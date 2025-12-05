const allQuizzesData = {
  metadata: {
    python_full: { title: "Python Mastery Quiz", description: "A 10-question quiz covering Python basics, data types, control flow, functions, lists, and common built-ins." },
    input_data: { title: "Input Data Quiz", description: "Short input-related quiz (legacy)." }
  },

  python_full: [
    { question: "Which function reads input from the console as a string in Python?", options: ["read()", "input()", "scanf()", "gets()"], answer: "input()" },
    { question: "What is the result of: type(3.14)?", options: ["int", "float", "str", "double"], answer: "float" },
    { question: "Which operator checks equality in Python?", options: ["=", "==", "===", ":="], answer: "==" },
    { question: "How do you create a list with numbers 1,2,3?", options: ["(1,2,3)", "[1,2,3]", "{1,2,3}", "list(1,2,3)"], answer: "[1,2,3]" },
    { question: "What does 'len(s)' return for a string s?", options: ["Number of characters", "Last character", "First index", "Type of s"], answer: "Number of characters" },
    { question: "Which keyword begins a function definition?", options: ["func", "def", "function", "lambda"], answer: "def" },
    { question: "How do you add an item x to the end of list L?", options: ["L.add(x)", "L.append(x)", "append(L,x)", "L.push(x)"], answer: "L.append(x)" },
    { question: "What is the output of: print('a', 'b', sep='-')?", options: ["a b", "ab", "a-b", "Error"], answer: "a-b" },
    { question: "Which of these is a valid dictionary literal?", options: ["[1,2,3]", "{'k': 'v'}", "(1:'a')", "dict[1,2]"], answer: "{'k': 'v'}" },
    { question: "What does '//' operator do in Python?", options: ["Floating division", "Integer (floor) division", "Modulo", "Exponent"], answer: "Integer (floor) division" },
    { question: "How do you write a conditional that checks x is greater than 10?", options: ["if x > 10:", "if (x > 10) then:", "if x => 10:", "if x greater 10:"], answer: "if x > 10:" },
    { question: "Which statement exits the nearest enclosing loop immediately?", options: ["stop", "break", "exit", "return"], answer: "break" },
    { question: "How to create a set from a list L?", options: ["set(L)", "list(L)", "{L}", "new Set(L)"], answer: "set(L)" },
    { question: "What is the correct way to import only 'sqrt' from math?", options: ["import math.sqrt", "from math import sqrt", "import sqrt from math", "include math.sqrt"], answer: "from math import sqrt" },
    { question: "What does 'enumerate(iterable)' provide when looping?", options: ["Only items", "Index and item pairs", "Only indices", "Length then items"], answer: "Index and item pairs" },
    { question: "Which expression creates a list of numbers 0..4?", options: ["range(4)", "list(range(5))", "range(0,4)", "list(0..4)"], answer: "list(range(5))" },
    { question: "What is a lambda in Python?", options: ["A loop", "An anonymous function", "A list method", "A string format"], answer: "An anonymous function" },
    { question: "How to catch exceptions in Python?", options: ["try/except", "catch/except", "try/catch", "error handle"], answer: "try/except" },
    { question: "What will 'a == b' return?", options: ["Assignment", "Boolean (True/False)", "Syntax error", "Both values"], answer: "Boolean (True/False)" },
    { question: "What's the output of: bool('') ?", options: ["True", "False", "''", "Error"], answer: "False" }
  ],

  input_data: [
    { question: "Which function is used to get input from the user in Python?", options: ["print()", "get()", "input()", "read()"], answer: "input()" },
    { question: "What is the default data type returned by the input() function?", options: ["integer (int)", "float", "string (str)", "boolean (bool)"], answer: "string (str)" },
    { question: "To convert input from a string to an integer, which function should you use?", options: ["float()", "str()", "int()", "convert()"], answer: "int()" }
  ]
};

const TIMER_DEFAULT_SECONDS = 40;
const QUESTIONS_PER_RUN = 10;

function getUrlParameter(name) {
  name = name.replace(/[[]/, '\\[').replace(/[\]]/, '\\]');
  const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
  const results = regex.exec(location.search);
  return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

document.addEventListener('DOMContentLoaded', () => {
  const questionTextElement = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  const nextButton = document.getElementById('next-button');
  const questionNumberDisplay = document.getElementById('question-number');
  const scoreDisplay = document.getElementById('score-display');
  const questionScreen = document.getElementById('question-screen');
  const resultScreen = document.getElementById('result-screen');
  const startScreen = document.getElementById('start-screen');
  const startButton = document.getElementById('start-button');
  const finalScoreSpan = document.querySelector('#final-score span');
  const resultMessageDisplay = document.getElementById('result-message');
  const homeButton = document.getElementById('home-button');
  const quizSessionTitle = document.getElementById('quiz-session-title');
  const startQuizDescription = document.getElementById('start-quiz-description');
  const startQuestionCount = document.getElementById('start-question-count');
  const timerDisplay = document.getElementById('timer-display');
  const sessionTitle = document.getElementById('session-title');

  if (!questionTextElement || !optionsContainer) {
    console.warn('Required elements missing. Check quiz.html IDs for question-text and options-container.');
  }

  let currentQuizId = null;
  let quizQuestions = [];
  let currentQuestionIndex = 0;
  let score = 0;
  let selectedAnswer = null;
  let answered = false;

  let timerSeconds = TIMER_DEFAULT_SECONDS;
  let timerInterval = null;


  function initializeQuizSession() {
    currentQuizId = getUrlParameter('quiz');

    if (!currentQuizId || !allQuizzesData[currentQuizId]) {
      const metaKeys = Object.keys(allQuizzesData.metadata || {});
      if (metaKeys.length > 0) {
        currentQuizId = (metaKeys.includes('python_full')) ? 'python_full' : metaKeys[0];
        console.info('No quiz param found — defaulting to:', currentQuizId);
      } else {
        console.warn('No quizzes available in allQuizzesData.');
        if (quizSessionTitle) quizSessionTitle.textContent = 'No quizzes available';
        if (startQuizDescription) startQuizDescription.textContent = 'Sorry — there are no quizzes configured.';
        if (startQuestionCount) startQuestionCount.textContent = 0;
        if (startButton) startButton.disabled = true;
        return;
      }
    }

    const metadata = allQuizzesData.metadata[currentQuizId] || { title: currentQuizId, description: '' };
    if (quizSessionTitle) quizSessionTitle.textContent = metadata.title || 'Quiz Session';
    if (startQuizDescription) startQuizDescription.textContent = metadata.description || '';
    const availableCount = (allQuizzesData[currentQuizId] || []).length;
    if (startQuestionCount) startQuestionCount.textContent = QUESTIONS_PER_RUN;
    if (startButton) startButton.disabled = (availableCount === 0);
    if (sessionTitle) sessionTitle.textContent = `Python Pro - ${metadata.title}`;
  }

  function prepareRandomQuestions() {
    const pool = allQuizzesData[currentQuizId] || [];
    if (pool.length === 0) return [];

    const shuffled = shuffleArray(pool);
    const picked = shuffled.slice(0, Math.min(QUESTIONS_PER_RUN, shuffled.length));

    if (picked.length < QUESTIONS_PER_RUN) {
      const extras = [];
      for (const key of Object.keys(allQuizzesData)) {
        if (key === 'metadata') continue;
        if (key === currentQuizId) continue;
        (allQuizzesData[key] || []).forEach(q => extras.push(q));
      }
      const shuffledExtras = shuffleArray(extras);
      while (picked.length < QUESTIONS_PER_RUN && shuffledExtras.length > 0) {
        picked.push(shuffledExtras.shift());
      }
    }

    return picked;
  }

  function startTimer() {
    stopTimer();
    timerSeconds = TIMER_DEFAULT_SECONDS;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      timerSeconds--;
      updateTimerDisplay();
      if (timerSeconds <= 0) {
        clearInterval(timerInterval);
        handleTimeUp();
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerDisplay() {
    if (!timerDisplay) return;
    const mm = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const ss = String(timerSeconds % 60).padStart(2, '0');
    timerDisplay.textContent = `${mm}:${ss}`;
    if (timerSeconds <= 10) timerDisplay.classList.add('timer-warning');
    else timerDisplay.classList.remove('timer-warning');
  }

  function handleTimeUp() {
    if (answered) return;
    answered = true;
    const currentQuestion = quizQuestions[currentQuestionIndex];
    document.querySelectorAll('.option-button').forEach(btn => {
      btn.disabled = true;
      if (btn.textContent === currentQuestion.answer) btn.classList.add('correct');
      else if (btn.classList.contains('selected')) btn.classList.add('incorrect');
    });
    nextButton.disabled = false;
    setTimeout(() => {
      if (currentQuestionIndex + 1 < quizQuestions.length) {
        currentQuestionIndex++;
        loadQuestion();
      } else {
        showResults();
      }
    }, 900);
  }

  function loadQuestion() {
    stopTimer();
    answered = false;
    selectedAnswer = null;
    if (nextButton) nextButton.disabled = true;

    const currentQuestion = quizQuestions[currentQuestionIndex];
    if (!currentQuestion) return;

    if (questionNumberDisplay) questionNumberDisplay.textContent = `Question ${currentQuestionIndex + 1} of ${quizQuestions.length}`;
    if (scoreDisplay) scoreDisplay.textContent = `Score: ${score}`;
    if (questionTextElement) questionTextElement.textContent = currentQuestion.question;
    if (optionsContainer) optionsContainer.innerHTML = '';

    const opts = shuffleArray(currentQuestion.options || []);
    opts.forEach(option => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-button';
      btn.textContent = option;
      btn.addEventListener('click', () => {
        if (answered) return;
        document.querySelectorAll('.option-button').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedAnswer = option;
        checkAnswer();
      });
      optionsContainer.appendChild(btn);
    });

    startTimer();
  }

  function checkAnswer() {
    if (answered) return;
    answered = true;
    stopTimer();
    const currentQuestion = quizQuestions[currentQuestionIndex];
    const optionButtons = Array.from(document.querySelectorAll('.option-button'));
    optionButtons.forEach(btn => {
      btn.disabled = true;
      if (btn.textContent === currentQuestion.answer) btn.classList.add('correct');
      else if (btn.classList.contains('selected')) btn.classList.add('incorrect');
    });

    if (selectedAnswer === currentQuestion.answer) {
      score++;
      if (scoreDisplay) scoreDisplay.textContent = `Score: ${score}`;
    }

    if (nextButton) nextButton.disabled = false;
  }

  function handleNextQuestion() {
    if (!answered) {
      stopTimer();
      answered = true;
      const currentQuestion = quizQuestions[currentQuestionIndex];
      document.querySelectorAll('.option-button').forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === currentQuestion.answer) btn.classList.add('correct');
      });
      if (nextButton) nextButton.disabled = false;
      setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizQuestions.length) loadQuestion();
        else showResults();
      }, 700);
      return;
    }

    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) loadQuestion();
    else showResults();
  }

  function showResults() {
    stopTimer();
    if (questionScreen && resultScreen) {
      questionScreen.classList.remove('active-screen');
      questionScreen.classList.add('hidden-screen');
      resultScreen.classList.remove('hidden-screen');
      resultScreen.classList.add('active-screen');
    }
    if (finalScoreSpan) finalScoreSpan.textContent = `${score} / ${quizQuestions.length}`;
    const percentage = (quizQuestions.length === 0) ? 0 : (score / quizQuestions.length) * 100;
    if (resultMessageDisplay) {
      if (percentage === 100) resultMessageDisplay.textContent = "Excellent! You are a Python Master!";
      else if (percentage >= 75) resultMessageDisplay.textContent = "Great job! You have a strong understanding of the basics.";
      else if (percentage >= 50) resultMessageDisplay.textContent = "Good effort! Review the lessons to solidify your knowledge.";
      else resultMessageDisplay.textContent = "Keep practicing! Review the lessons and examples sections.";
    }
  }

  function startQuizFlow() {
    score = 0;
    currentQuestionIndex = 0;
    selectedAnswer = null;
    answered = false;

    quizQuestions = prepareRandomQuestions();
    if (quizQuestions.length === 0) {
      alert('No questions available for this quiz.');
      return;
    }

    if (startScreen && questionScreen) {
      startScreen.classList.remove('active-screen');
      startScreen.classList.add('hidden-screen');
      questionScreen.classList.remove('hidden-screen');
      questionScreen.classList.add('active-screen');
    }

    loadQuestion();
  }

  if (nextButton) nextButton.addEventListener('click', handleNextQuestion);
  if (homeButton) homeButton.addEventListener('click', () => window.location.href = './quiz.html');
  if (startButton) startButton.addEventListener('click', startQuizFlow);

  initializeQuizSession();

  window.__quizDebug = {
    getQuizId: () => currentQuizId,
    getQuizPoolLength: () => (allQuizzesData[currentQuizId] || []).length,
    pickSample: () => prepareRandomQuestions()
  };
});
