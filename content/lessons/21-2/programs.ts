import type { Program } from "@/lib/programs";

export const programs: Record<string, Program> = {
  pricer: {
    id: "21.2/pricer",
    title: "A pricer that tests itself",
    file: "pricer.cpp",
    code: String.raw`#include <algorithm>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <numbers>
#include <random>
#include <string>
#include <vector>

struct Market { double spot, rate, vol; };

// What a contract pays, given the prices on its dates.
class Payoff {
public:
    virtual ~Payoff() = default;
    virtual double operator()(const std::vector<double>& path) const = 0;
};

class Call : public Payoff {
public:
    explicit Call(double strike) : strike_(strike) {}
    double operator()(const std::vector<double>& path) const override {
        return std::max(path.back() - strike_, 0.0);
    }
private:
    double strike_;
};

class AverageCall : public Payoff {
public:
    explicit AverageCall(double strike) : strike_(strike) {}
    double operator()(const std::vector<double>& path) const override {
        double sum = 0;
        for (double price : path) sum += price;
        return std::max(sum / static_cast<double>(path.size()) - strike_, 0.0);
    }
private:
    double strike_;
};

// One seed, one list of random numbers.
class Random {
public:
    explicit Random(std::uint64_t seed) : engine_(seed) {}
    double uniform() {  // above 0 and at most 1
        return static_cast<double>((engine_() >> 11) + 1) * 0x1.0p-53;
    }
    double normal() {   // two uniform numbers make two normal ones (lesson 2.15)
        if (has_spare_) { has_spare_ = false; return spare_; }
        const double radius = std::sqrt(-2.0 * std::log(uniform()));
        const double angle = 2.0 * std::numbers::pi * uniform();
        spare_ = radius * std::sin(angle);
        has_spare_ = true;
        return radius * std::cos(angle);
    }
private:
    std::mt19937_64 engine_;
    double spare_ = 0;
    bool has_spare_ = false;
};

// Mean and spread of a stream of numbers, without keeping the numbers.
class RunningStats {
public:
    void add(double x) {
        ++n_;
        const double before = x - mean_;
        mean_ += before / static_cast<double>(n_);
        squares_ += before * (x - mean_);
    }
    double mean() const { return mean_; }
    double error() const {  // spread of one number, over the root of their count
        const double n = static_cast<double>(n_);
        return std::sqrt(squares_ / (n - 1)) / std::sqrt(n);
    }
private:
    std::int64_t n_ = 0;
    double mean_ = 0, squares_ = 0;
};

RunningStats simulate(const Payoff& payoff, const Market& m,
                      const std::vector<double>& dates, std::int64_t paths,
                      Random& random) {
    const double discount = std::exp(-m.rate * dates.back());
    std::vector<double> path(dates.size());
    RunningStats stats;
    for (std::int64_t i = 0; i < paths; ++i) {
        double log_price = std::log(m.spot), now = 0;
        for (std::size_t k = 0; k < dates.size(); ++k) {
            const double step = dates[k] - now;
            log_price += (m.rate - 0.5 * m.vol * m.vol) * step
                       + m.vol * std::sqrt(step) * random.normal();
            path[k] = std::exp(log_price);
            now = dates[k];
        }
        stats.add(discount * payoff(path));
    }
    return stats;
}

// Prints a price beside the known one. True if they agree within 3 errors.
bool test(const std::string& name, const RunningStats& s, double known) {
    const double distance = (s.mean() - known) / s.error();
    const bool good = std::abs(distance) < 3;
    std::cout << name << s.mean() << " +- " << 1.96 * s.error() << "   known "
              << known << "   off by " << distance << " errors   "
              << (good ? "ok" : "WRONG") << '\n';
    return good;
}

int main() {
    std::cout << std::fixed << std::setprecision(4);
    const Market market{100, 0.05, 0.20};
    const std::vector<double> year_end{1.0};
    std::vector<double> month_ends;
    for (int k = 1; k <= 12; ++k) month_ends.push_back(k / 12.0);

    Random random(2026);
    const std::int64_t paths = 1'000'000;
    const auto share = simulate(Call(0), market, year_end, paths, random);
    const auto call = simulate(Call(100), market, year_end, paths, random);
    const auto average = simulate(AverageCall(100), market, month_ends, paths,
                                  random);

    bool good = test("share         ", share, 100.0);
    good &= test("call          ", call, 10.4506);
    good &= test("average call  ", average, 6.1561);
    return good ? 0 : 1;  // 0 tells the computer that all went well
}`,
    output: String.raw`share         100.0069 +- 0.0396   known 100.0000   off by 0.3410 errors   ok
call          10.4442 +- 0.0289   known 10.4506   off by -0.4377 errors   ok
average call  6.1643 +- 0.0167   known 6.1561   off by 0.9590 errors   ok`,
  },
  threads: {
    id: "21.2/threads",
    title: "The same price from several threads",
    file: "threads.cpp",
    code: String.raw`#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <numbers>
#include <random>
#include <thread>
#include <vector>

class Random {
public:
    Random(std::uint32_t seed, std::uint32_t stream) {
        std::seed_seq both{seed, stream};  // mixes the two numbers
        engine_.seed(both);
    }
    double uniform() {
        return static_cast<double>((engine_() >> 11) + 1) * 0x1.0p-53;
    }
    double normal() {  // half of the pair is enough here
        return std::sqrt(-2.0 * std::log(uniform()))
             * std::cos(2.0 * std::numbers::pi * uniform());
    }
private:
    std::mt19937_64 engine_;
};

struct RunningStats {
    std::int64_t n = 0;
    double mean = 0, squares = 0;

    void add(double x) {
        ++n;
        const double before = x - mean;
        mean += before / static_cast<double>(n);
        squares += before * (x - mean);
    }
    // Takes in the results of somebody else's paths.
    void merge(const RunningStats& other) {
        if (other.n == 0) return;
        const double a = static_cast<double>(n), b = static_cast<double>(other.n);
        const double gap = other.mean - mean;
        mean += gap * b / (a + b);
        squares += other.squares + gap * gap * a * b / (a + b);
        n += other.n;
    }
    double error() const {
        const double count = static_cast<double>(n);
        return std::sqrt(squares / (count - 1) / count);
    }
};

// A call with strike 100: spot 100, rate 5%, volatility 20%, one year
RunningStats price_call(std::int64_t paths, Random random) {
    RunningStats stats;
    for (std::int64_t i = 0; i < paths; ++i) {
        const double end = 100 * std::exp(0.03 + 0.20 * random.normal());
        stats.add(std::exp(-0.05) * std::max(end - 100, 0.0));
    }
    return stats;
}

int main() {
    std::cout << std::fixed << std::setprecision(4);
    const std::int64_t paths = 8'000'000;
    for (unsigned count : {1u, 2u, 4u}) {
        const auto start = std::chrono::steady_clock::now();
        std::vector<RunningStats> parts(count);  // one place for each thread
        std::vector<std::thread> team;
        for (unsigned k = 0; k < count; ++k) {
            team.emplace_back([&parts, k, count] {
                parts[k] = price_call(paths / count, Random(2026, k));
            });
        }
        for (std::thread& t : team) t.join();  // wait until all are done

        RunningStats all;
        for (const RunningStats& part : parts) all.merge(part);
        const std::chrono::duration<double, std::milli> took =
            std::chrono::steady_clock::now() - start;
        std::cout << count << " thread(s): " << all.mean << " +- "
                  << 1.96 * all.error() << " from " << all.n << " paths\n"
                  << "    " << took.count() << " ms\n";
    }
}`,
    output: String.raw`1 thread(s): 10.4461 +- 0.0102 from 8000000 paths
    804.0329 ms
2 thread(s): 10.4454 +- 0.0102 from 8000000 paths
    384.7212 ms
4 thread(s): 10.4459 +- 0.0102 from 8000000 paths
    240.4044 ms`,
    steady: ["1 thread(s): 10.4461 +- 0.0102 from 8000000 paths", "2 thread(s): 10.4454 +- 0.0102 from 8000000 paths", "4 thread(s): 10.4459 +- 0.0102 from 8000000 paths"],
  },
  race: {
    id: "21.2/race",
    title: "Two threads, one generator, no guard",
    file: "race.cpp",
    code: String.raw`#include <algorithm>
#include <cstdint>
#include <iostream>
#include <latch>
#include <random>
#include <thread>
#include <vector>

int main() {
    const std::size_t each = 5'000'000;
    std::mt19937_64 shared(2026);  // one generator, and nobody guards it
    std::vector<std::uint64_t> a(each), b(each);
    std::latch start(2);           // lets both threads begin together
    auto fill = [&](std::vector<std::uint64_t>& out) {
        start.arrive_and_wait();
        for (std::uint64_t& x : out) x = shared();
    };
    std::thread first(fill, std::ref(a)), second(fill, std::ref(b));
    first.join();
    second.join();

    std::vector<std::uint64_t> all(a);
    all.insert(all.end(), b.begin(), b.end());
    std::sort(all.begin(), all.end());
    const auto last = std::unique(all.begin(), all.end());
    std::cout << "numbers drawn:     " << all.size() << '\n';
    std::cout << "different numbers: " << last - all.begin() << '\n';
}`,
    output: String.raw`numbers drawn:     10000000
different numbers: 9966773`,
    steady: ["numbers drawn:     10000000"],
    faulty: true,
  },
};
