import { randInt, randNonZero, pick, term, joinTerms, formatPolynomial } from "./helpers";

export type Exercise = {
  question: string;
  answer: string;
  steps?: string[];
};

export type MathTemplate = {
  id: string;
  label: string;
  description: string;
  generate: () => Exercise;
};

function generateLinearEquation(): Exercise {
  const a = randNonZero(-9, 9);
  const x = randInt(-10, 10);
  const b = randInt(-15, 15);
  const c = a * x + b;

  const lhs = joinTerms([term(a, "x"), term(b)]);
  const isolated = joinTerms([term(a, "x")]);

  return {
    question: `פתרו את המשוואה: ${lhs} = ${c}`,
    answer: `x = ${x}`,
    steps: [
      `${isolated} = ${c - b}`,
      `x = (${c - b}) / ${a} = ${x}`,
    ],
  };
}

function generateQuadraticEquation(): Exercise {
  const r1 = randInt(-9, 9);
  let r2 = randInt(-9, 9);
  while (r2 === r1) r2 = randInt(-9, 9);

  const b = -(r1 + r2);
  const c = r1 * r2;
  const question = formatPolynomial([c, b, 1]);
  const sortedRoots = [r1, r2].sort((x, y) => x - y);

  return {
    question: `פתרו את המשוואה הריבועית: ${question} = 0`,
    answer: `x = ${sortedRoots[0]} או x = ${sortedRoots[1]}`,
    steps: [
      `מחפשים שני מספרים שסכומם ${-b} ומכפלתם ${c}: ${r1} ו${r2 < 0 ? "" : "-"}${r2}`,
      `פירוק לגורמים: (x ${r1 >= 0 ? "-" : "+"} ${Math.abs(r1)})(x ${
        r2 >= 0 ? "-" : "+"
      } ${Math.abs(r2)}) = 0`,
      `x = ${sortedRoots[0]} או x = ${sortedRoots[1]}`,
    ],
  };
}

function randomPolyCoeffs(maxDegree: number): number[] {
  const degree = randInt(2, maxDegree);
  const coeffs = Array.from({ length: degree + 1 }, () => randInt(-6, 6));
  coeffs[degree] = randNonZero(-6, 6); // leading coefficient must not be 0
  return coeffs;
}

function generateDerivative(): Exercise {
  const coeffs = randomPolyCoeffs(4);
  const derivative = coeffs.slice(1).map((c, i) => c * (i + 1));

  return {
    question: `מצאו את הנגזרת של הפונקציה: f(x) = ${formatPolynomial(coeffs)}`,
    answer: `f'(x) = ${formatPolynomial(derivative)}`,
    steps: [
      "לפי כלל החזקה: הנגזרת של a·x^n היא a·n·x^(n-1)",
      `f'(x) = ${formatPolynomial(derivative)}`,
    ],
  };
}

function generateIndefiniteIntegral(): Exercise {
  const degree = randInt(1, 3);
  // Build derivative-side coefficients so integration always yields integers:
  // coefficient of x^n in f(x) is k*(n+1), so the antiderivative term is k*x^(n+1).
  const coeffs: number[] = [];
  for (let power = 0; power <= degree; power++) {
    const k = randInt(-4, 4);
    coeffs[power] = k * (power + 1);
  }
  if (coeffs[degree] === 0) coeffs[degree] = degree + 1;

  const antiderivative = coeffs.map((c, power) => c / (power + 1));
  antiderivative.unshift(0); // shift up one degree; constant term handled separately

  const question = formatPolynomial(coeffs);
  const answerCoeffs = [...antiderivative];
  const answerPoly = formatPolynomial(answerCoeffs);

  return {
    question: `מצאו את האינטגרל הלא מסוים: ∫ (${question}) dx`,
    answer: `${answerPoly} + C`,
    steps: [
      "לפי כלל החזקה באינטגרציה: ∫ a·x^n dx = (a/(n+1))·x^(n+1) + C",
      `${answerPoly} + C`,
    ],
  };
}

function generateFactoring(): Exercise {
  const k = randNonZero(-6, 6);
  const power = pick([1, 2]);
  const inner = [randNonZero(-8, 8), randNonZero(-8, 8)];
  // f(x) = k * x^power * (inner[0] + inner[1]*x)
  const variable = power === 1 ? "x" : `x^${power}`;
  const term0Power = power;
  const term1Power = power + 1;

  const coeffs: number[] = [];
  coeffs[term0Power] = k * inner[0];
  coeffs[term1Power] = k * inner[1];
  for (let i = 0; i < term1Power; i++) if (coeffs[i] === undefined) coeffs[i] = 0;

  const question = formatPolynomial(coeffs);
  const innerFormatted = joinTerms([term(inner[0]), term(inner[1], "x")]);

  return {
    question: `פרקו לגורמים: ${question}`,
    answer: `${k === 1 ? "" : k === -1 ? "-" : k}${variable}(${innerFormatted})`,
    steps: [
      `הגורם המשותף הגדול ביותר הוא ${k === 1 ? "" : k}${variable}`,
      `${k === 1 ? "" : k}${variable}(${innerFormatted})`,
    ],
  };
}

function generateLinearSystem(): Exercise {
  const x = randInt(-8, 8);
  const y = randInt(-8, 8);

  const a1 = randNonZero(-6, 6);
  const b1 = randNonZero(-6, 6);
  let a2 = randNonZero(-6, 6);
  let b2 = randNonZero(-6, 6);
  // Ensure the system has a unique solution (nonzero determinant).
  while (a1 * b2 - a2 * b1 === 0) {
    a2 = randNonZero(-6, 6);
    b2 = randNonZero(-6, 6);
  }

  const c1 = a1 * x + b1 * y;
  const c2 = a2 * x + b2 * y;

  const eq1 = `${joinTerms([term(a1, "x"), term(b1, "y")])} = ${c1}`;
  const eq2 = `${joinTerms([term(a2, "x"), term(b2, "y")])} = ${c2}`;

  return {
    question: `פתרו את מערכת המשוואות:\n${eq1}\n${eq2}`,
    answer: `x = ${x}, y = ${y}`,
    steps: [
      "אפשר לפתור בשיטת ההשוואה, ההצבה או הכפלה בגורם מתאים וחיסור המשוואות",
      `הפתרון: x = ${x}, y = ${y}`,
    ],
  };
}

export const MATH_TEMPLATES: MathTemplate[] = [
  {
    id: "linear-equation",
    label: "משוואה ליניארית",
    description: "פתרון משוואה ממעלה ראשונה עם נעלם אחד",
    generate: generateLinearEquation,
  },
  {
    id: "quadratic-equation",
    label: "משוואה ריבועית",
    description: "פתרון משוואה ריבועית עם שורשים שלמים, בפירוק לגורמים",
    generate: generateQuadraticEquation,
  },
  {
    id: "linear-system",
    label: "מערכת משוואות",
    description: "מערכת של שתי משוואות ליניאריות עם שני נעלמים",
    generate: generateLinearSystem,
  },
  {
    id: "factoring",
    label: "פירוק לגורמים",
    description: "הוצאת גורם משותף מפולינום",
    generate: generateFactoring,
  },
  {
    id: "derivative",
    label: "נגזרות",
    description: "נגזרת של פונקציה פולינומית לפי כלל החזקה",
    generate: generateDerivative,
  },
  {
    id: "integral",
    label: "אינטגרלים",
    description: "אינטגרל לא מסוים של פונקציה פולינומית",
    generate: generateIndefiniteIntegral,
  },
];

export function getTemplate(id: string): MathTemplate | undefined {
  return MATH_TEMPLATES.find((t) => t.id === id);
}
