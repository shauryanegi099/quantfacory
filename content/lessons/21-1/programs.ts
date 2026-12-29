import type { Program } from "@/lib/programs";

export const programs: Record<string, Program> = {
  types: {
    id: "21.1/types",
    title: "What fits into a number",
    file: "types.cpp",
    code: String.raw`#include <cstdint>
#include <iomanip>
#include <iostream>
#include <limits>

int main() {
    // Every variable has a type. It fixes the size in memory, for good.
    std::cout << "bytes:  int " << sizeof(int) << ", long " << sizeof(long)
              << ", double " << sizeof(double) << ", float " << sizeof(float)
              << ", bool " << sizeof(bool) << '\n';
    std::cout << "largest int:      " << std::numeric_limits<int>::max() << '\n';

    // 1,200 lots of 75 units at 25,000 each
    std::int64_t lots = 1200, units = 75, price = 25000;
    std::int64_t value = lots * units * price;
    std::cout << "value, 64 bits:   " << value << '\n';
    std::cout << "kept in 32 bits:  " << static_cast<std::int32_t>(value) << '\n';

    // Whole numbers divide to a whole number
    int wins = 7, trades = 12;
    std::cout << "7 / 12 as int:    " << wins / trades << '\n';
    double rate = static_cast<double>(wins) / trades;
    std::cout << "7 / 12 as double: " << rate << '\n';

    // How many binary digits a decimal number keeps
    std::cout << "digits: float " << std::numeric_limits<float>::digits
              << ", double " << std::numeric_limits<double>::digits << '\n';
    float small = 0;
    double exact = 0;
    for (int i = 0; i < 10'000'000; ++i) {
        small += 0.01f;
        exact += 0.01;
    }
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "0.01 added ten million times\n";
    std::cout << "  as float:       " << small << '\n';
    std::cout << "  as double:      " << exact << '\n';
}`,
    output: String.raw`bytes:  int 4, long 8, double 8, float 4, bool 1
largest int:      2147483647
value, 64 bits:   2250000000
kept in 32 bits:  -2044967296
7 / 12 as int:    0
7 / 12 as double: 0.583333
digits: float 24, double 53
0.01 added ten million times
  as float:       95680.95
  as double:      100000.00`,
  },
  values: {
    id: "21.1/values",
    title: "Copies and second names",
    file: "values.cpp",
    code: String.raw`#include <iostream>
#include <vector>

// Gets a copy of the list. The caller's list stays as it is.
void add_cost_to_copy(std::vector<double> prices) {
    for (double& p : prices) p += 1.0;
}

// Gets the caller's own list under a second name.
void add_cost(std::vector<double>& prices) {
    for (double& p : prices) p += 1.0;
}

// The caller's own list again, and a promise to change nothing.
double average(const std::vector<double>& prices) {
    double sum = 0;
    for (double p : prices) sum += p;
    return sum / static_cast<double>(prices.size());
}

int main() {
    std::vector<double> prices{100, 101, 99};

    add_cost_to_copy(prices);
    std::cout << "after the copy got the cost: " << average(prices) << '\n';
    add_cost(prices);
    std::cout << "after the list got the cost: " << average(prices) << '\n';

    std::vector<double> second = prices;  // in C++ this copies every number
    second[0] = 0;
    std::cout << "first price, second list changed: " << prices[0] << '\n';

    std::vector<double> year(252 * 1000);
    std::cout << "the vector itself: " << sizeof(year) << " bytes, its numbers: "
              << year.size() * sizeof(double) << " bytes\n";
}`,
    output: String.raw`after the copy got the cost: 100
after the list got the cost: 101
first price, second list changed: 101
the vector itself: 24 bytes, its numbers: 2016000 bytes`,
  },
  layout: {
    id: "21.1/layout",
    title: "One sum in three orders",
    file: "layout.cpp",
    code: String.raw`#include <algorithm>
#include <chrono>
#include <iostream>
#include <numeric>
#include <random>
#include <string>
#include <vector>

// Runs a loop, prints its sum and how long it took.
template <typename Loop>
void timed(const std::string& name, Loop loop) {
    auto start = std::chrono::steady_clock::now();
    double sum = loop();
    std::chrono::duration<double, std::milli> took =
        std::chrono::steady_clock::now() - start;
    std::cout << name << "sum " << static_cast<long>(sum) << '\n'
              << "    " << took.count() << " ms\n";
}

int main() {
    const std::size_t rows = 187'500, cols = 48;
    // One long row of numbers. Entry (i, j) stands at place i * cols + j.
    std::vector<double> table(rows * cols);
    for (std::size_t k = 0; k < table.size(); ++k) table[k] = k % 10;

    timed("along the rows:   ", [&] {
        double sum = 0;
        for (std::size_t i = 0; i < rows; ++i)
            for (std::size_t j = 0; j < cols; ++j) sum += table[i * cols + j];
        return sum;
    });
    timed("down the columns: ", [&] {
        double sum = 0;
        for (std::size_t j = 0; j < cols; ++j)
            for (std::size_t i = 0; i < rows; ++i) sum += table[i * cols + j];
        return sum;
    });

    // The same places in a shuffled order
    std::vector<unsigned> order(table.size());
    std::iota(order.begin(), order.end(), 0u);
    std::shuffle(order.begin(), order.end(), std::mt19937_64(1));
    timed("shuffled:         ", [&] {
        double sum = 0;
        for (unsigned k : order) sum += table[k];
        return sum;
    });
}`,
    output: String.raw`along the rows:   sum 40500000
    4.93821 ms
down the columns: sum 40500000
    45.2271 ms
shuffled:         sum 40500000
    33.9218 ms`,
    steady: ["along the rows:   sum 40500000", "down the columns: sum 40500000", "shuffled:         sum 40500000"],
  },
  overrun: {
    id: "21.1/overrun",
    title: "One step too far",
    file: "overrun.cpp",
    code: String.raw`#include <iostream>
#include <vector>

double highest(const std::vector<double>& x) {
    double top = x[0];
    for (std::size_t i = 1; i <= x.size(); ++i) {
        if (x[i] > top) top = x[i];
    }
    return top;
}

int main() {
    std::vector<double> closes{101, 103, 102, 98, 96, 130};
    closes.pop_back();  // 130 was a typing mistake, so take it out again
    std::cout << "Closes in the list: " << closes.size() << '\n';
    std::cout << "Highest close:      " << highest(closes) << '\n';
}`,
    output: String.raw`Closes in the list: 5
Highest close:      130`,
    faulty: true,
  },
  growth: {
    id: "21.1/growth",
    title: "How often does a vector move?",
    file: "growth.cpp",
    code: String.raw`#include <iostream>
#include <vector>

int main() {
    std::vector<double> x;
    long moves = 0, copies = 0;
    for (int i = 0; i < 1'000'000; ++i) {
        const auto room = x.capacity();
        const auto filled = x.size();
        x.push_back(i);
        if (x.capacity() != room) {  // the numbers have moved to a new block
            ++moves;
            copies += static_cast<long>(filled);
        }
    }
    std::cout << "added " << x.size() << ", moved " << moves << " times, copied "
              << copies << " numbers\n";
}`,
    output: String.raw`added 1000000, moved 21 times, copied 1048575 numbers`,
  },
};
