import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
    TbArrowLeft,
    TbBook,
    TbRefresh,
    TbCheck,
    TbX,
} from 'react-icons/tb'

const CONCEPT_NAMES = {
    1: 'Variables and Assignment',
    2: 'Python Operators',
    3: 'Python Data Types',
    4: 'Loops and Iteration',
}

const API_URL = 'http://localhost:8080/api'

const PracticePage = () => {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const conceptId = searchParams.get('conceptId') || '1'
    const mode = searchParams.get('mode') || 'practice'
    const conceptName =
        CONCEPT_NAMES[conceptId] || 'Python Fundamentals'

    const [questions, setQuestions] = useState([])
    const [questionIndex, setQuestionIndex] = useState(0)
    const [selectedAnswer, setSelectedAnswer] = useState(null)
    const [submitted, setSubmitted] = useState(false)
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [result, setResult] = useState(null)

    // Fetch questions from the database for the selected concept.
    useEffect(() => {
        const fetchQuestions = async () => {
            setLoading(true)
            setError('')
            setQuestions([])
            setQuestionIndex(0)
            setSelectedAnswer(null)
            setSubmitted(false)
            setResult(null)

            try {
                const response = await fetch(
                    `${API_URL}/questions/concept/${conceptId}`
                )

                if (!response.ok) {
                    throw new Error('Unable to load practice questions.')
                }

                const data = await response.json()

                if (!Array.isArray(data) || data.length === 0) {
                    throw new Error(
                        'No questions are available for this concept yet.'
                    )
                }

                const formattedQuestions = data.map((item) => ({
                    id: item.id,
                    question: item.questionText,
                    options: [
                        item.optionA,
                        item.optionB,
                        item.optionC,
                        item.optionD,
                    ],
                    answer: item.correctAnswer
                        .trim()
                        .toUpperCase()
                        .charCodeAt(0) - 65,
                    explanation: item.explanation,
                    difficulty: item.difficulty,
                }))

                setQuestions(formattedQuestions)
            } catch (err) {
                setError(
                    err.message ||
                    'Unable to connect to the backend.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchQuestions()
    }, [conceptId])

    const question = questions[questionIndex]

    const isCorrect = result
        ? result.correct
        : false

    const handleSubmit = async () => {
        if (
            selectedAnswer === null ||
            saving ||
            submitted ||
            !question
        ) {
            return
        }

        setSaving(true)
        setError('')

        try {
            const storedUser = JSON.parse(
                localStorage.getItem('learnovaUser') || '{}'
            )

            const studentId =
                storedUser.id ??
                storedUser.studentId ??
                storedUser.userId

            if (!studentId) {
                throw new Error(
                    'Student ID not found. Please log in again.'
                )
            }

            /*
             * This uses your existing practice submission endpoint.
             * The backend must create/find a valid attempt, save the
             * answer, update BKT mastery, and return the result.
             */
            const response = await fetch(
                `${API_URL}/practice/submit`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        studentId: Number(studentId),
                        questionId: question.id,
                        selectedAnswer: String.fromCharCode(
                            65 + selectedAnswer
                        ),
                        timeTakenSeconds: 0,
                    }),
                }
            )

            const data = await response.json().catch(() => ({}))

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.message ||
                    'Failed to save your practice result.'
                )
            }

            setResult(data)
            setSubmitted(true)
        } catch (err) {
            setError(
                err.message ||
                'Unable to submit your answer. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    const handleNextQuestion = () => {
        if (questionIndex < questions.length - 1) {
            setQuestionIndex((previous) => previous + 1)
            setSelectedAnswer(null)
            setSubmitted(false)
            setResult(null)
            setError('')
        } else {
            navigate('/dashboard')
        }
    }

    return (
        <main
            style={{
                maxWidth: '760px',
                margin: '40px auto',
                padding: '24px',
                fontFamily: 'inherit',
                color: '#1e293b',
            }}
        >
            <button
                type="button"
                className="btn btn--secondary btn--md"
                onClick={() => navigate('/dashboard')}
            >
                <TbArrowLeft size={18} />
                Back to Dashboard
            </button>

            <section
                style={{
                    marginTop: '28px',
                    padding: '28px',
                    borderRadius: '16px',
                    border: '1px solid #e5e7eb',
                    background: '#ffffff',
                    color: '#1e293b',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'center',
                    }}
                >
                    {mode === 'review' ? (
                        <TbBook size={28} color="#6366f1" />
                    ) : (
                        <TbRefresh size={28} color="#6366f1" />
                    )}

                    <div>
                        <h1
                            style={{
                                margin: 0,
                                color: '#1e293b',
                                fontSize: '28px',
                                fontWeight: 700,
                            }}
                        >
                            {mode === 'review'
                                ? 'Concept Review'
                                : 'Practice Questions'}
                        </h1>

                        <p
                            style={{
                                marginTop: '6px',
                                marginBottom: 0,
                                color: '#64748b',
                                fontSize: '14px',
                            }}
                        >
                            {conceptName}
                        </p>
                    </div>
                </div>

                <hr
                    style={{
                        margin: '24px 0',
                        border: 0,
                        borderTop: '1px solid #e2e8f0',
                    }}
                />

                {loading ? (
                    <p>Loading questions...</p>
                ) : error && questions.length === 0 ? (
                    <div
                        role="alert"
                        style={{
                            padding: '14px',
                            borderRadius: '8px',
                            background: '#fef2f2',
                            color: '#991b1b',
                        }}
                    >
                        {error}
                        <button
                            type="button"
                            className="btn btn--secondary btn--md"
                            onClick={() => window.location.reload()}
                            style={{ marginLeft: '12px' }}
                        >
                            Retry
                        </button>
                    </div>
                ) : question ? (
                    <>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '12px',
                                flexWrap: 'wrap',
                            }}
                        >
                            <p
                                style={{
                                    color: '#64748b',
                                    fontSize: '14px',
                                    margin: 0,
                                }}
                            >
                                Question {questionIndex + 1} of{' '}
                                {questions.length}
                            </p>

                            <span
                                style={{
                                    padding: '5px 10px',
                                    borderRadius: '20px',
                                    background: '#eef2ff',
                                    color: '#4338ca',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                }}
                            >
                                {question.difficulty}
                            </span>
                        </div>

                        <h2
                            style={{
                                fontSize: '20px',
                                lineHeight: 1.6,
                                color: '#1e293b',
                                marginTop: '20px',
                            }}
                        >
                            {question.question}
                        </h2>

                        <div
                            style={{
                                display: 'grid',
                                gap: '12px',
                                marginTop: '20px',
                            }}
                        >
                            {question.options.map((option, index) => {
                                const correctOption =
                                    submitted &&
                                    result?.correctAnswer ===
                                    String.fromCharCode(65 + index)

                                const wrongOption =
                                    submitted &&
                                    selectedAnswer === index &&
                                    !isCorrect

                                const isSelected =
                                    selectedAnswer === index

                                return (
                                    <button
                                        key={`${question.id}-${index}`}
                                        type="button"
                                        disabled={submitted || saving}
                                        onClick={() =>
                                            setSelectedAnswer(index)
                                        }
                                        style={{
                                            width: '100%',
                                            padding: '14px 16px',
                                            textAlign: 'left',
                                            borderRadius: '10px',
                                            border: correctOption
                                                ? '2px solid #16a34a'
                                                : wrongOption
                                                    ? '2px solid #dc2626'
                                                    : isSelected
                                                        ? '2px solid #6366f1'
                                                        : '1px solid #cbd5e1',
                                            background: correctOption
                                                ? '#f0fdf4'
                                                : wrongOption
                                                    ? '#fef2f2'
                                                    : isSelected
                                                        ? '#eef2ff'
                                                        : '#ffffff',
                                            color: correctOption
                                                ? '#166534'
                                                : wrongOption
                                                    ? '#991b1b'
                                                    : '#334155',
                                            fontSize: '15px',
                                            fontWeight: isSelected
                                                ? 600
                                                : 400,
                                            cursor:
                                                submitted || saving
                                                    ? 'default'
                                                    : 'pointer',
                                        }}
                                    >
                                        {String.fromCharCode(65 + index)}.{' '}
                                        {option}
                                    </button>
                                )
                            })}
                        </div>

                        {error && (
                            <div
                                role="alert"
                                style={{
                                    marginTop: '20px',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    background: '#fef2f2',
                                    color: '#991b1b',
                                    fontSize: '14px',
                                }}
                            >
                                {error}
                            </div>
                        )}

                        {!submitted ? (
                            <button
                                type="button"
                                className="btn btn--primary btn--md"
                                onClick={handleSubmit}
                                disabled={
                                    selectedAnswer === null || saving
                                }
                                style={{
                                    marginTop: '24px',
                                    opacity:
                                        selectedAnswer === null || saving
                                            ? 0.6
                                            : 1,
                                }}
                            >
                                {saving
                                    ? 'Saving Result...'
                                    : 'Check Answer'}
                            </button>
                        ) : (
                            <div
                                role="status"
                                style={{
                                    marginTop: '24px',
                                    padding: '20px',
                                    borderRadius: '12px',
                                    background: isCorrect
                                        ? '#f0fdf4'
                                        : '#fef2f2',
                                    border: `1px solid ${isCorrect
                                            ? '#bbf7d0'
                                            : '#fecaca'
                                        }`,
                                }}
                            >
                                <h3
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        marginTop: 0,
                                        color: isCorrect
                                            ? '#166534'
                                            : '#991b1b',
                                        fontSize: '20px',
                                    }}
                                >
                                    {isCorrect ? (
                                        <>
                                            <TbCheck size={24} />
                                            Correct answer!
                                        </>
                                    ) : (
                                        <>
                                            <TbX size={24} />
                                            Incorrect answer
                                        </>
                                    )}
                                </h3>

                                <p
                                    style={{
                                        color: '#475569',
                                        lineHeight: 1.7,
                                    }}
                                >
                                    {result?.explanation ||
                                        question.explanation}
                                </p>

                                <p
                                    style={{
                                        color: '#334155',
                                        fontWeight: 600,
                                    }}
                                >
                                    Score: {result?.score ?? 0}%
                                </p>

                                <p
                                    style={{
                                        color: '#334155',
                                        fontWeight: 600,
                                    }}
                                >
                                    Updated mastery:{' '}
                                    {result?.masteryPercentage ?? 0}%
                                </p>

                                <button
                                    type="button"
                                    className="btn btn--primary btn--md"
                                    onClick={handleNextQuestion}
                                >
                                    {questionIndex < questions.length - 1
                                        ? 'Next Question'
                                        : 'Finish and Return to Dashboard'}
                                </button>
                            </div>
                        )}
                    </>
                ) : null}
            </section>
        </main>
    )
}

export default PracticePage;