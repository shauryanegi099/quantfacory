import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "cloud-becomes-density", title: "A cloud of particles becomes a density", line: "A thousand marbles jump about in a shaken tray. An equation that knows no marble draws the shape of their heap." },
    { slug: "calm-half-fills-up", title: "Where the steps are small, people pile up", line: "Nobody is pushed anywhere, and still one half of the hall fills and the other half empties." },
    { slug: "same-chance-two-ways", title: "One chance, found two ways", line: "An area on the left, a height on the right. One belongs to a single start, the other to a single question." },
  ],
  terms: [
    { id: "generator", term: "Generator", meaning: "The rule that turns a function f into its expected rate of change along a random path, as a function of the point where the path is now." },
    { id: "backward-equation", term: "Kolmogorov backward equation", meaning: "The equation for the expected value of one later quantity, as a function of the starting point." },
    { id: "forward-equation", term: "Kolmogorov forward equation", meaning: "The equation that moves the density of a random path ahead in time, for one given start. Physicists call it the Fokker-Planck equation." },
    { id: "adjoint", term: "Adjoint", meaning: "The partner of a rule for functions: it lets one move the rule from one factor under an integral to the other. For a matrix it is the transpose." },
    { id: "probability-flow", term: "Probability flow", meaning: "The probability that crosses a point per unit of time, counted from left to right." },
  ],
  formulas: [
    { name: "Generator of an SDE", tex: "Lf(x) = a(x)\\,f'(x) + \\tfrac12\\,b^2(x)\\,f''(x)", says: "The expected rate of change of f(X) when X is at x and dX = a(X) dt + b(X) dB." },
    { name: "Kolmogorov backward equation", tex: "u_t = a\\,u_x + \\tfrac12\\,b^2\\,u_{xx}, \\qquad u(0,x) = g(x)", says: "u(t, x) is the expected value of g after a time t, from the start x. The variable is the start." },
    { name: "Kolmogorov forward equation (Fokker-Planck)", tex: "p_t = -(a\\,p)_y + \\tfrac12\\,(b^2 p)_{yy}", says: "p(t, y) is the density of the place y after a time t, for one start. The variable is the end point." },
    { name: "Probability flow", tex: "J = a\\,p - \\tfrac12\\,(b^2 p)_y, \\qquad p_t = -J_y", says: "What passes the point y per unit of time, from left to right." },
    { name: "Stationary density without flow", tex: "p(y) = \\frac{C}{b^2(y)}\\,\\exp\\Bigl(\\int^y \\frac{2a(z)}{b^2(z)}\\,dz\\Bigr)", says: "Valid if the constant C can be chosen so that the total is 1, and if nothing is lost at the ends." },
  ],
};
