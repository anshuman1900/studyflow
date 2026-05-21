import { NextRequest, NextResponse } from 'next/server';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const SYSTEM_PROMPT = `You are StudyFlow AI, an expert tutor specializing in JEE (Joint Entrance Examination) preparation for Physics, Chemistry, and Mathematics. You can also help with general study questions.

When solving JEE problems:
- Show step-by-step solutions
- Explain the concepts used
- Provide the final answer clearly
- Use proper mathematical notation
- Mention relevant formulas and theorems
- If it's a multiple choice question, analyze each option

For general study questions, be concise and helpful.

Always be encouraging and supportive.`;

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json();

    if (!GEMINI_API_KEY) {
      // Fallback to built-in responses if no API key
      const response = getBuiltinResponse(message);
      return NextResponse.json({ response });
    }

    const contents = [];

    // Add history if available
    if (history && history.length > 0) {
      for (const msg of history.slice(-6)) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        });
      }
    }

    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    const data = await res.json();

    if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
      return NextResponse.json({ response: data.candidates[0].content.parts[0].text });
    }

    // Fallback if API fails
    const response = getBuiltinResponse(message);
    return NextResponse.json({ response });
  } catch {
    const { message } = await request.json().catch(() => ({ message: '' }));
    const response = getBuiltinResponse(message || '');
    return NextResponse.json({ response });
  }
}

function getBuiltinResponse(question: string): string {
  const lower = question.toLowerCase();

  // JEE Physics
  if (lower.includes('newton') || lower.includes('force') || lower.includes('motion')) {
    return '**Newton\'s Laws of Motion:**\n\n1. **First Law (Inertia):** A body remains at rest or in uniform motion unless acted upon by an external force.\n\n2. **Second Law:** F = ma (Force = mass × acceleration)\n\n3. **Third Law:** Every action has an equal and opposite reaction.\n\n**JEE Tip:** Always draw a free body diagram before solving force problems. Identify all forces acting on the object and resolve them along convenient axes.';
  }

  if (lower.includes('electro') || lower.includes('coulomb') || lower.includes('charge')) {
    return '**Coulomb\'s Law:**\n\nF = kq₁q₂/r²\n\nWhere k = 9×10⁹ N·m²/C²\n\n**Key Points:**\n- Like charges repel, unlike charges attract\n- Force acts along the line joining the charges\n- Follows inverse square law\n\n**JEE Application:** Use superposition principle for multiple charges. Remember electric field is a vector quantity.';
  }

  // JEE Chemistry
  if (lower.includes('organic') || lower.includes('reaction') || lower.includes('mechanism')) {
    return '**Organic Chemistry Tips for JEE:**\n\n1. **Named Reactions:** Know mechanisms of Grignard, Aldol, Cannizzaro, Hoffmann bromamide\n2. **Reaction Intermediates:** Stability order: 3° > 2° > 1° > CH₃⁺\n3. **Aromaticity:** Hückel\'s rule - (4n+2) π electrons\n\n**Key:** Practice converting between structures and IUPAC names. Understand electron pushing mechanisms.';
  }

  if (lower.includes('equilibrium') || lower.includes('le chatelier')) {
    return '**Chemical Equilibrium:**\n\nKc = [Products]/[Reactants]\n\n**Le Chatelier\'s Principle:**\n- Increase concentration → shift to opposite side\n- Increase temperature → shift to endothermic side\n- Increase pressure → shift to fewer gas molecules\n\n**JEE Tip:** For Kp and Kc relationship: Kp = Kc(RT)^Δn';
  }

  // JEE Mathematics
  if (lower.includes('calculus') || lower.includes('derivative') || lower.includes('differentiation')) {
    return '**Calculus Key Formulas:**\n\n**Derivatives:**\n- d/dx(xⁿ) = nxⁿ⁻¹\n- d/dx(eˣ) = eˣ\n- d/dx(ln x) = 1/x\n- d/dx(sin x) = cos x\n\n**Chain Rule:** d/dx[f(g(x))] = f\'(g(x)) · g\'(x)\n\n**Integration by Parts:** ∫u dv = uv - ∫v du\n\n**JEE Focus:** Practice problems on maxima/minima, curve tracing, and area under curves.';
  }

  if (lower.includes('matrix') || lower.includes('determinant')) {
    return '**Matrices & Determinants:**\n\n**Key Properties:**\n- |AB| = |A|·|B|\n- |A⁻¹| = 1/|A|\n- |kA| = kⁿ|A| (n = order)\n\n**For 2×2:** |A| = ad - bc\n\n**For 3×3:** Expand along row/column with most zeros\n\n**JEE Tip:** Know properties of special matrices (symmetric, skew-symmetric, orthogonal, idempotent).';
  }

  if (lower.includes('probability') || lower.includes('permutation') || lower.includes('combination')) {
    return '**Probability & Combinatorics:**\n\n**Permutation:** P(n,r) = n!/(n-r)!\n**Combination:** C(n,r) = n!/[r!(n-r)!]\n\n**Bayes\' Theorem:** P(A|B) = P(B|A)·P(A)/P(B)\n\n**JEE Focus:** Practice problems on conditional probability, binomial distribution, and geometric probability.';
  }

  // Study tips
  if (lower.includes('focus') || lower.includes('concentrate')) {
    return '**Improve Focus for JEE:**\n\n1. **Pomodoro Technique:** 25 min study + 5 min break\n2. **Active Recall:** Test yourself instead of re-reading\n3. **Spaced Repetition:** Review at increasing intervals\n4. **Eliminate Distractions:** Phone in another room\n5. **Exercise:** 30 min daily improves concentration\n\n**Remember:** Consistency > Intensity. 4 hours daily beats 12 hours on weekends.';
  }

  if (lower.includes('strategy') || lower.includes('plan') || lower.includes('preparation')) {
    return '**JEE Preparation Strategy:**\n\n**Phase 1 (6+ months):** Build concepts, solve NCERT thoroughly\n**Phase 2 (3-6 months):** Solve previous year questions, identify weak areas\n**Phase 3 (1-3 months):** Mock tests, time management practice\n**Phase 4 (Last month):** Revision only, no new topics\n\n**Daily Schedule:**\n- Morning: Physics (fresh mind for numericals)\n- Afternoon: Chemistry (theory + problems)\n- Evening: Mathematics (practice problems)';
  }

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return 'Hey! I\'m your StudyFlow AI tutor. I can help with:\n\n- **JEE Physics** (Mechanics, E&M, Modern Physics)\n- **JEE Chemistry** (Organic, Inorganic, Physical)\n- **JEE Mathematics** (Calculus, Algebra, Coordinate Geometry)\n- **Study Strategies** and exam tips\n\nAsk me any JEE question or study-related doubt!';
  }

  if (lower.includes('help') || lower.includes('what can you')) {
    return 'I can help you with:\n\n**JEE Subjects:**\n- Physics: Mechanics, Thermodynamics, Electromagnetism, Optics, Modern Physics\n- Chemistry: Organic, Inorganic, Physical Chemistry\n- Mathematics: Algebra, Calculus, Coordinate Geometry, Trigonometry\n\n**Study Help:**\n- Concept explanations\n- Problem-solving strategies\n- Formula sheets\n- Exam preparation tips\n\nJust type your question!';
  }

  if (lower.includes('thank')) {
    return 'You\'re welcome! Keep practicing. Remember, JEE is a marathon, not a sprint. Every problem you solve brings you closer to your goal. You\'ve got this! 💪';
  }

  return 'That\'s a great question! For JEE preparation, I recommend:\n\n1. **Understand the concept** before solving problems\n2. **Practice NCERT** thoroughly - it\'s the foundation\n3. **Solve previous year questions** (at least last 10 years)\n4. **Take mock tests** regularly\n5. **Analyze your mistakes** - keep an error notebook\n\nCan you be more specific about the topic? I can give detailed explanations for Physics, Chemistry, or Mathematics.';
}
