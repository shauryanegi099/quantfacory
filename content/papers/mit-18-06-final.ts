import { choice, formula, own, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "One matrix, taken apart", points: 12, lessons: ["0.6"],
    given: r`$$A = \begin{pmatrix}1&2&0&1\\2&4&1&4\\3&6&3&9\end{pmatrix}$$`,
    parts: [
      part("a", r`Write $A = LU$, with ones on the diagonal of $L$. What is the entry of $L$ in row 3 and column 2?`, value("3"), r`Take 2 times row 1 from row 2, 3 times row 1 from row 3, then 3 times the new row 2 from row 3:

$$L = \begin{pmatrix}1&0&0\\2&1&0\\3&3&1\end{pmatrix}, \qquad U = \begin{pmatrix}1&2&0&1\\0&0&1&2\\0&0&0&0\end{pmatrix}.$$`),
      part("b", r`How many columns are independent?`, value("2", { tol: 0 }), r`$U$ is already in reduced form, with two pivots, in the columns 1 and 3.`),
      part("c", r`One basis vector of the nullspace is $(-2, 1, 0, 0)$. The other is $(p, 0, q, 1)$. What is $q$?`, value("-2"), r`The second row of $U$ gives $q + 2 = 0$, and the first $p + 1 = 0$. So the vector is $(-1, 0, -2, 1)$.`),
      part("d", r`$b$ is the sum of the four columns. What is the complete solution of $Ax = b$?`, choice(0, r`$(1,1,1,1) + s(-2,1,0,0) + t(-1,0,-2,1)$`, r`$(1,1,1,1)$ only`, r`$s(-2,1,0,0) + t(-1,0,-2,1)$`, r`$(4,4,4,4) + s(-2,1,0,0)$`), r`One solution is $(1, 1, 1, 1)$. Add the whole nullspace. The posted answer has $(3, -2, 0, 1)$ as the second direction. This is not in the nullspace: $A$ turns it into $(0, 2, 6)$.`),
    ] },
  { title: "A curve with powers of two", points: 11, lessons: ["3.5", "1.7", "0.6"],
    given: r`You fit $y = C + D \cdot 2^t$ by least squares to the points $(0, 6)$, $(1, 4)$ and $(2, 0)$.`,
    parts: [
      part("a", r`Which three equations would hold if the curve went through all points?`, choice(1, r`$C + 0D = 6$, $C + D = 4$, $C + 2D = 0$`, r`$C + D = 6$, $C + 2D = 4$, $C + 4D = 0$`, r`$C + 2D = 6$, $C + 4D = 4$, $C + 8D = 0$`), r`$2^t$ is 1, 2 and 4.`),
      part("b1", r`What is $C$?`, value("8"), r`The normal equations are $3C + 7D = 10$ and $7C + 21D = 14$. They give $C = 8$ and $D = -2$.`),
      part("b2", r`What is $D$?`, value("-2"), r`$D = -2$. The fitted values are 6, 4 and 0: the curve goes through all three points.`),
      part("c", r`The best curve is $y = 0$ for the data $(2, k, 1)$. What is $k$?`, value("-3"), r`The data must be orthogonal to $(1, 1, 1)$ and $(1, 2, 4)$: $2 + k + 1 = 0$, and $2 + 2k + 4 = 0$ as well. So $k = -3$, and all multiples of $(2, -3, 1)$ work.`, r`The fit is zero when the data are orthogonal to both columns.`),
    ] },
  { title: "A matrix from what it does", points: 11, lessons: ["0.6"],
    given: r`$Av_i = b_i$ for $i = 1, \dots, n$, all in $\mathbb R^n$. The $v_i$ are the columns of $V$, and the $b_i$ those of $B$.`,
    parts: [
      part("a", r`When do these equations fix $A$, and what is it then?`, choice(2, r`When the $b_i$ are independent: $A = V^{-1}B$`, r`When the $v_i$ are independent: $A = V^{-1}B$`, r`When the $v_i$ are independent: $A = BV^{-1}$`, r`Always: $A = BV^{-1}$`), r`The equations say $AV = B$. If the $v_i$ are independent, $V$ has an inverse, and you multiply by it from the right.`),
      part("b", r`What is the column space of $A$?`, choice(1, r`All combinations of the $v_i$`, r`All combinations of the $b_i$`, r`Always all of $\mathbb R^n$`), r`Every $x$ is a combination of the $v_i$. So every $Ax$ is a combination of the $b_i$.`),
      part("c", r`When does $A$ have an inverse, and what is it?`, choice(0, r`When the $b_i$ are independent too: $VB^{-1}$`, r`Always: $VB^{-1}$`, r`When the $b_i$ are independent too: $B^{-1}V$`), r`$(BV^{-1})^{-1} = VB^{-1}$, and for this $B$ needs an inverse.`),
    ] },
  { title: "A limit and two curves", points: 11, lessons: ["4.3", "0.7", "0.8"],
    parts: [
      part("a", r`Each year $\frac15$ of those who prefer calculus change to linear algebra, and $\frac{1}{10}$ of the others change to calculus. At first everybody prefers calculus. Which share prefers it in the long run?`, value("1/3"), r`The matrix is $\begin{pmatrix}0.8&0.1\\0.2&0.9\end{pmatrix}$. The eigenvector for the eigenvalue 1 is $\left(\frac13, \frac23\right)$. The other eigenvalue is 0.7, and its part dies out.`),
      part("b1", r`$x' = 3x - 4y$ and $y' = 2x - 3y$ with $x(0) = 1$, $y(0) = 0$. What is $x(t)$?`, formula("2*exp(t)-exp(-t)", { t: [0, 2] }), r`The eigenvalues are 1 with the eigenvector $(2, 1)$ and $-1$ with $(1, 1)$. The start is $(1, 0) = (2, 1) - (1, 1)$. So $(x, y) = e^t(2, 1) - e^{-t}(1, 1)$. The posted answer has a plus there, but at $t = 0$ that gives $(3, 2)$.`, r`Write the start as a combination of the eigenvectors.`),
      part("b2", r`What is $y(t)$?`, formula("exp(t)-exp(-t)", { t: [0, 2] }), r`The second entry: $e^t - e^{-t}$.`),
      part("c", r`For which starts does the solution stay on one straight line through the origin?`, choice(2, "For every start", r`Only for multiples of $(1, 0)$ or $(0, 1)$`, r`For multiples of $(2, 1)$ or of $(1, 1)$`, "For none but zero"), r`For multiples of an eigenvector. Then only one exponential remains, and it changes the length but not the line.`),
    ] },
  { title: "A rotation and a projection", points: 11, lessons: ["0.7", "0.6"],
    given: r`$A$ rotates space by 120° around the axis $x = y = z$. It sends $(1,0,0)$ to $(0,1,0)$, this to $(0,0,1)$, and this back to $(1,0,0)$.`,
    parts: [
      part("a", r`What is the angle between $(0,1,0) - (1,0,0)$ and the axis $(1,1,1)$, in degrees?`, value("90"), r`The product $(-1, 1, 0) \cdot (1, 1, 1)$ is zero. So they are at right angles, as it must be for a rotation around this axis.`),
      part("b1", r`What is $A$?`, choice(1, r`$\begin{pmatrix}0&1&0\\0&0&1\\1&0&0\end{pmatrix}$`, r`$\begin{pmatrix}0&0&1\\1&0&0\\0&1&0\end{pmatrix}$`, r`$\begin{pmatrix}1&0&0\\0&0&1\\0&1&0\end{pmatrix}$`), r`The columns are the images of the three unit vectors.`),
      part("b2", r`What is the sum of the eigenvalues of $A$?`, value("0"), r`The trace is zero. Three rotations by 120° are a full turn, so $A^3 = I$ and every eigenvalue satisfies $\lambda^3 = 1$: $1$, $e^{2\pi i/3}$ and $e^{-2\pi i/3}$. Their sum is zero.`),
      part("c", r`$P$ projects onto the plane $x + 2y + z = 0$. What are its eigenvalues and eigenvectors?`, choice(0, r`0 for $(1,2,1)$, and 1 for $(-2,1,0)$ and $(1,-1,1)$`, r`1 for $(1,2,1)$, and 0 for $(-2,1,0)$ and $(1,-1,1)$`, r`0 for all three of them`), r`The direction $(1, 2, 1)$ is at right angles to the plane and goes to zero. Vectors in the plane stay as they are, so their eigenvalue is 1. The posted answer prints 0 for them, which is a slip.`),
    ] },
  { title: "A matrix of rank one", points: 11, lessons: ["0.7", "3.8"],
    given: r`$$A = \begin{pmatrix}1&2\\2&4\\3&6\end{pmatrix}$$`,
    parts: [
      part("a1", r`What is the largest eigenvalue of $A^TA$?`, value("70"), r`$A^TA = \begin{pmatrix}14&28\\28&56\end{pmatrix}$. Its determinant is 0 and its trace 70. So the eigenvalues are 70 and 0, with the unit eigenvectors $\frac{1}{\sqrt5}(1, 2)$ and $\frac{1}{\sqrt5}(-2, 1)$.`),
      part("a2", r`How many times is 0 an eigenvalue of $AA^T$?`, value("2", { tol: 0 }), r`$AA^T$ is $3 \times 3$ with the rank 1. Its eigenvalues are 70, 0, 0. The eigenvector for 70 is $\frac{1}{\sqrt{14}}(1, 2, 3)$. Two more, at right angles to it and to each other, are $\frac{1}{\sqrt5}(-2, 1, 0)$ and $\frac{1}{\sqrt{70}}(3, 6, -5)$.`),
      part("b", r`What does the Gram-Schmidt process do with the columns of $A$?`, choice(1, "It gives two unit vectors", r`It gives $\frac{1}{\sqrt{14}}(1,2,3)$ and then stops, because nothing is left of the second column`, r`It gives $(1,2,3)$ twice`), r`The second column is twice the first. Take its part along the first away, and zero is left. Zero cannot be made into a unit vector.`),
      part("c", r`$A$ is any $m \times n$ matrix with $m > n$. Why can $AA^T$ not be positive definite? When is $A^TA$ positive definite?`, own("$AA^T$ is $m \\times m$, but its rank is at most $n < m$. So it is singular.", "$x^TA^TAx = |Ax|^2 \\ge 0$.", "It is positive definite exactly when the columns of $A$ are independent."), r`$AA^T$ is an $m \times m$ matrix with a rank of at most $n < m$. So some $x \ne 0$ goes to zero, and it is not positive definite.

$x^TA^TAx = |Ax|^2$ is positive for every $x \ne 0$ exactly when $Ax = 0$ only for $x = 0$: the columns of $A$ must be independent.`),
    ] },
  { title: "Three determinants", points: 11, lessons: ["0.7"],
    given: r`$$C = \begin{pmatrix}x&1&1&1\\1&1&1&1\\1&1&1&0\\1&1&0&0\end{pmatrix}$$

$A$ is this matrix with $x = 1$, and $B$ is it with $x = 0$.`,
    parts: [
      part("a", r`$\det A$`, value("0"), r`The first two rows are equal.`),
      part("b1", r`What is the cofactor $C_{11}$?`, value("-1"), r`It is the determinant of $\begin{pmatrix}1&1&1\\1&1&0\\1&0&0\end{pmatrix}$, which is $-1$: one exchange of rows makes it triangular.`),
      part("b2", r`$\det B$`, value("1"), r`The determinant is linear in the first row: $\det A = \det B + 1 \cdot C_{11}$. So $\det B = 0 + 1 = 1$. Its size is the volume of the box in $\mathbb R^4$ whose edges are the rows of $B$.`, r`Compare $A$ and $B$. They differ in one entry.`),
      part("c", r`$\det C$ for any $x$`, formula("1-x", { x: [-3, 3] }), r`$\det B + xC_{11} = 1 - x$. At $x = 1$ it is zero, as in (a).`),
    ] },
  { title: "Similar and diagonal matrices", points: 11, lessons: ["0.7"],
    parts: [
      part("a", r`$B = M^{-1}AM$, and $A^k \to 0$ as $k \to \infty$. Show that $B^k \to 0$.`, own("$B^k = M^{-1}A^kM$, as the inner factors cancel.", "$M$ is fixed, so the product goes to zero with $A^k$."), r`In $B^k = M^{-1}AM\,M^{-1}AM \cdots$ the inner factors cancel: $B^k = M^{-1}A^kM$. Since $M$ is fixed, this goes to zero with $A^k$.`),
      part("b", r`$S$ is a fixed $3 \times 3$ matrix with an inverse. Show that all $A$ for which $S^{-1}AS$ is diagonal form a subspace.`, own("The zero matrix is in the set.", "$S^{-1}(cA_1 + dA_2)S = cS^{-1}A_1S + dS^{-1}A_2S$.", "Sums and multiples of diagonal matrices are diagonal."), r`For two such matrices and numbers $c, d$: $S^{-1}(cA_1 + dA_2)S = cS^{-1}A_1S + dS^{-1}A_2S$. Both parts are diagonal, and so is the sum. The zero matrix belongs to the set as well.`),
      part("c", r`What is the dimension of this space?`, value("3", { tol: 0 }), r`3. Let $D_i$ have a single 1, at the place $i$ of the diagonal. Then $SD_1S^{-1}$, $SD_2S^{-1}$ and $SD_3S^{-1}$ form a basis.`),
    ] },
  { title: "Currents in a square", points: 11, lessons: ["0.6", "0.7"],
    given: r`A network has 4 nodes, and each pair is joined by an edge with resistance 1. So there are 6 edges, each with its direction from the lower to the higher node number. $v$ holds the 4 voltages, and $Av$ the 6 voltage differences.`,
    parts: [
      part("a1", r`What is the rank of $A$?`, value("3", { tol: 0 }), r`$Av = 0$ holds only if all voltages are equal. So the nullspace has the dimension 1, and the rank is $4 - 1 = 3$.`),
      part("a2", r`What is the dimension of the nullspace of $A^T$?`, value("3", { tol: 0 }), r`$6 - 3 = 3$. These are the independent loops of the network.`),
      part("b", r`What are the diagonal entries of $A^TA$?`, value("3"), r`Each counts the edges at a node: 3. Every other entry is $-1$. The rank is 3 again, and the nullspace is the line through $(1, 1, 1, 1)$.`),
      part("c1", r`Hold the voltages $v_1 = 1$ and $v_4 = 0$. At the nodes 2 and 3 as much current flows in as out. What is $v_2$?`, value("1/2"), r`The nodes 2 and 3 play the same part, so $v_2 = v_3$ and no current flows between them. At node 2: $(1 - v_2) + (v_3 - v_2) + (0 - v_2) = 0$ gives $v_2 = \frac12$.`, r`The nodes 2 and 3 play the same part.`),
      part("c2", r`How much current arrives at node 4?`, value("2"), r`1 straight from node 1, and $\frac12$ each from the nodes 2 and 3. Together 2.`),
    ] },
];
