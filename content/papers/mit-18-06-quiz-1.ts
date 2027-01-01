import { choice, own, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "From the solution back to the system", points: 24, lessons: ["0.6"],
    given: r`Elimination turns $Ax = b$ into $Rx = d$, where $R$ is a $3 \times 3$ matrix in reduced row echelon form. The complete solution is

$$x = \begin{pmatrix}4\\0\\0\end{pmatrix} + c_1\begin{pmatrix}2\\1\\0\end{pmatrix} + c_2\begin{pmatrix}5\\0\\1\end{pmatrix}.$$`,
    parts: [
      part("a1", r`What is the rank of $R$?`, value("1", { tol: 0 }), r`There are two free directions among three unknowns. So the rank is $3 - 2 = 1$, and only the first row of $R$ is not zero.`),
      part("a2", r`The first row of $R$ is $(1, u, v)$. What is $u$?`, value("-2"), r`$(2, 1, 0)$ solves $Rx = 0$: $2 + u = 0$.`),
      part("a3", r`What is $v$?`, value("-5"), r`$(5, 0, 1)$ solves $Rx = 0$: $5 + v = 0$. And $d = (4, 0, 0)$.`),
      part("b1", r`Elimination took 3 times row 1 from row 2, and 5 times row 1 from row 3. What is the second entry in the third row of $A$?`, value("-10"), r`Undo it: the third row of $A$ is $5 \cdot (1, -2, -5) = (5, -10, -25)$, and the second is $(3, -6, -15)$. With the matrix $E$ that connects them, $EA = R$:

$$E = \begin{pmatrix}1&0&0\\-3&1&0\\-5&0&1\end{pmatrix}, \qquad A = E^{-1}R = \begin{pmatrix}1&-2&-5\\3&-6&-15\\5&-10&-25\end{pmatrix}.$$`),
      part("b2", r`What is the third entry of $b$?`, value("20"), r`$b = E^{-1}d = (4, 12, 20)$.`),
    ] },
  { title: "Nullspace and column space", points: 36, lessons: ["0.6"],
    given: r`$$A = \begin{pmatrix}0&1&2&2\\0&3&8&7\\0&0&4&2\end{pmatrix}$$`,
    parts: [
      part("a1", r`What is the dimension of the nullspace?`, value("2", { tol: 0 }), r`Elimination gives the rows $(0, 1, 0, 1)$ and $(0, 0, 1, \frac12)$ and a row of zeros. The rank is 2, so the nullspace has the dimension $4 - 2 = 2$: a plane in $\mathbb R^4$. One special solution is $(1, 0, 0, 0)$.`),
      part("a2", r`The other special solution is $(0, p, q, 1)$. What is $p$?`, value("-1"), r`The first row gives $p + 1 = 0$.`),
      part("a3", r`And $q$?`, value("-1/2"), r`The second row gives $q + \frac12 = 0$. Check with $A$: $-1 + 2 \cdot (-\frac12) + 2 = 0$.`),
      part("b", r`The column space is a plane in $\mathbb R^3$. For which $t$ does $(1, 1, t)$ lie in it?`, value("-4"), r`The pivot columns $(1, 3, 0)$ and $(2, 8, 4)$ span the plane. Both satisfy $6b_1 - 2b_2 + b_3 = 0$, so this is its equation. With $(1, 1, t)$: $6 - 2 + t = 0$.`, r`Find the equation of the plane through the two pivot columns.`),
      part("c", r`Let $B = \begin{pmatrix}A&A\\A&A\end{pmatrix}$, and let $R$ be the reduced form of $A$. What is the reduced form of $B$?`, choice(1, r`$\begin{pmatrix}R&R\\R&R\end{pmatrix}$`, r`$\begin{pmatrix}R&R\\0&0\end{pmatrix}$`, r`$\begin{pmatrix}R&0\\0&R\end{pmatrix}$`, r`$\begin{pmatrix}R&0\\0&0\end{pmatrix}$`), r`The lower half equals the upper half and disappears. The upper half $(A\ \ A)$ becomes $(R\ \ R)$. The rank stays 2.`),
    ] },
  { title: "Full row rank", points: 16, lessons: ["0.6"],
    given: r`$A$ is a $3 \times 5$ matrix with the rank 3.`,
    parts: [
      part("a", r`What is true of $Ax = b$?`, choice(2, "It always has exactly one solution", "It sometimes has no solution", "It always has many solutions", "It sometimes has exactly one solution"), r`Always many. Every row has a pivot, so there is always a solution. And $5 - 3 = 2$ free variables give many.`),
      part("b1", r`What is the column space?`, choice(0, r`All of $\mathbb R^3$`, r`A plane in $\mathbb R^3$`, r`All of $\mathbb R^5$`), r`It has the dimension 3 inside $\mathbb R^3$. So it is everything.`),
      part("b2", r`What is the dimension of the nullspace?`, value("2", { tol: 0 }), r`$5 - 3 = 2$. It is a plane in $\mathbb R^5$.`),
    ] },
  { title: "Is b in the column space?", points: 24, lessons: ["0.6"],
    given: r`$$A = \begin{pmatrix}2&1\\6&5\\2&4\end{pmatrix}, \qquad b = \begin{pmatrix}8\\28\\14\end{pmatrix}$$`,
    parts: [
      part("a", r`You know all solutions of $Ax = b$. How does this tell you whether $b$ is in the column space?`, own("$Ax$ is a combination of the columns of $A$, with the entries of $x$ as weights.", "So $b$ is in the column space exactly when there is at least one solution."), r`$Ax$ is a combination of the columns, with the weights $x_1$ and $x_2$. So $b$ lies in the column space exactly when $Ax = b$ has at least one solution.`),
      part("b1", r`Solve $Ax = b$. What is $x_1$?`, value("3"), r`The first two rows give $2x_1 + x_2 = 8$ and $6x_1 + 5x_2 = 28$. So $2x_2 = 4$, $x_2 = 2$ and $x_1 = 3$.`),
      part("b2", r`Is $b$ in the column space?`, choice(0, "Yes", "No"), r`Yes. The third row holds too: $2 \cdot 3 + 4 \cdot 2 = 14$.`),
    ] },
];
