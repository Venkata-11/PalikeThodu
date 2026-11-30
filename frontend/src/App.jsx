
import { useEffect, useState, useRef } from 'react'
import './App.css'

// Select the natural Telugu female voice (Microsoft Shruti).
function getTeluguVoice(voices) {
  return (
    voices.find(
      voice =>
        (voice.name.includes('శ్రుతి') ||
          /shruti/i.test(voice.name)) &&
        voice.lang === 'te-IN'
    ) ||
    voices.find(voice => voice.lang === 'te-IN')
  )
}

// Select an English voice, preferring Indian English.
function getEnglishVoice(voices) {
  return (
    voices.find(
      voice =>
        voice.lang === 'en-IN' &&
        /heera|female/i.test(voice.name)
    ) ||
    voices.find(voice => voice.lang === 'en-IN') ||
    voices.find(
      voice =>
        voice.lang.startsWith('en-') &&
        /zira|aria|female/i.test(voice.name)
    ) ||
    voices.find(voice => voice.lang.startsWith('en-'))
  )
}

// Speak Telugu using Microsoft Shruti when available.
function speakTelugu(text, onEnd, rate = 0.85) {
  const synth = window.speechSynthesis

  synth.cancel()

  let hasStarted = false
  let fallbackTimer

  const speakNow = (allowFallback = false) => {
    if (hasStarted) return

    const voices = synth.getVoices()

    if (!voices.length && !allowFallback) return

    hasStarted = true
    synth.removeEventListener('voiceschanged', handleVoicesChanged)
    clearTimeout(fallbackTimer)

    const teluguVoice = getTeluguVoice(voices)

    const message = new SpeechSynthesisUtterance(text)

    message.lang = 'te-IN'
    message.rate = rate
    message.pitch = 1
    message.volume = 1

    if (teluguVoice) {
      message.voice = teluguVoice
    }

    message.onend = () => {
      if (onEnd) {
        setTimeout(onEnd, 350)
      }
    }

    synth.speak(message)
  }

  const handleVoicesChanged = () => speakNow()

  speakNow()

  if (!hasStarted) {
    synth.addEventListener('voiceschanged', handleVoicesChanged)

    fallbackTimer = setTimeout(() => {
      speakNow(true)
    }, 1500)
  }
}

// Speak the welcome greeting using the correct voice for each language.
function speakBilingualGreeting(onEnd) {
  const synth = window.speechSynthesis

  synth.cancel()

  let hasStarted = false
  let fallbackTimer

  const startGreeting = (allowFallback = false) => {
    if (hasStarted) return

    const voices = synth.getVoices()

    if (!voices.length && !allowFallback) return

    hasStarted = true

    synth.removeEventListener('voiceschanged', handleVoicesChanged)
    clearTimeout(fallbackTimer)

    const teluguVoice = getTeluguVoice(voices)
    const englishVoice = getEnglishVoice(voices)

    const greetingParts = [
      {
        text: 'నమస్కారం!',
        lang: 'te-IN',
        voice: teluguVoice,
      },
      {
        text: 'మీ పేరు చెప్పగలరా?',
        lang: 'te-IN',
        voice: teluguVoice,
      },
    ]

    const speakPart = (index) => {
      if (index >= greetingParts.length) {
        if (onEnd) {
          setTimeout(onEnd, 350)
        }
        return
      }

      const part = greetingParts[index]
      const utterance = new SpeechSynthesisUtterance(part.text)

      utterance.lang = part.lang
      utterance.rate = 0.85
      utterance.pitch = 1
      utterance.volume = 1

      if (part.voice) {
        utterance.voice = part.voice
      }

      utterance.onend = () => {
        setTimeout(() => speakPart(index + 1), 180)
      }

      utterance.onerror = () => {
        setTimeout(() => speakPart(index + 1), 180)
      }

      synth.speak(utterance)
    }

    speakPart(0)
  }

  const handleVoicesChanged = () => startGreeting()

  startGreeting()

  if (!hasStarted) {
    synth.addEventListener('voiceschanged', handleVoicesChanged)

    fallbackTimer = setTimeout(() => {
      startGreeting(true)
    }, 1500)
  }
}

// Convert Telugu script into approximate English spelling.
function teluguToEnglish(text) {
  const vowels = {
    'అ': 'a', 'ఆ': 'aa', 'ఇ': 'i', 'ఈ': 'ee',
    'ఉ': 'u', 'ఊ': 'oo', 'ఋ': 'ru',
    'ఎ': 'e', 'ఏ': 'e', 'ఐ': 'ai',
    'ఒ': 'o', 'ఓ': 'o', 'ఔ': 'au',
  }

  const consonants = {
    'క': 'k', 'ఖ': 'kh', 'గ': 'g', 'ఘ': 'gh', 'ఙ': 'ng',
    'చ': 'ch', 'ఛ': 'chh', 'జ': 'j', 'ఝ': 'jh', 'ఞ': 'ny',
    'ట': 't', 'ఠ': 'th', 'డ': 'd', 'ఢ': 'dh', 'ణ': 'n',
    'త': 't', 'థ': 'th', 'ద': 'd', 'ధ': 'dh', 'న': 'n',
    'ప': 'p', 'ఫ': 'ph', 'బ': 'b', 'భ': 'bh', 'మ': 'm',
    'య': 'y', 'ర': 'r', 'ల': 'l', 'వ': 'v',
    'శ': 'sh', 'ష': 'sh', 'స': 's', 'హ': 'h',
    'ళ': 'l', 'ఱ': 'r',
  }

  const vowelSigns = {
    'ా': 'a', 'ి': 'i', 'ీ': 'ee',
    'ు': 'u', 'ూ': 'oo', 'ృ': 'ru',
    'ె': 'e', 'ే': 'e', 'ై': 'ai',
    'ొ': 'o', 'ో': 'o', 'ౌ': 'au',
  }

  const characters = Array.from(text)
  let result = ''

  for (let i = 0; i < characters.length; i++) {
    const char = characters[i]

    if (consonants[char]) {
      result += consonants[char]
      const next = characters[i + 1]

      if (vowelSigns[next]) {
        result += vowelSigns[next]
        i++
      } else if (next === '్') {
        i++
      } else {
        result += 'a'
      }
    } else if (vowels[char]) {
      result += vowels[char]
    } else if (char === 'ం') {
      result += 'm'
    } else if (char === 'ః') {
      result += 'h'
    } else {
      result += char
    }
  }

  return result.charAt(0).toUpperCase() + result.slice(1)
}

// Display English transliteration first and Telugu original second.
function bilingualValue(value) {
  if (!value) return 'Not provided'

  const hasTelugu = /[\u0C00-\u0C7F]/.test(value)

  if (hasTelugu) {
    return `${teluguToEnglish(value)} / ${value}`
  }

  return value
}

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <path
          d="M9 24h4l4-9 6 18 6-18 4 9h6"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function SplashScreen({ exiting }) {
  return (
    <section className={`splash-screen ${exiting ? 'is-exiting' : ''}`}>
      <div className="splash-content">
        <div className="splash-logo">
          <img
            src="/palikethodu-logo.png"
            alt="PalikeThodu"
          />
        </div>
      </div>
    </section>
  )
}

// Dashboard for elderly and pregnancy support users.
function SupportDashboard({ answers }) {
  const isElderly = answers.category === 'Elderly Support'

  const supportOptions = isElderly
    ? [
        {
          title: 'Hospital Visit Support',
          telugu: 'ఆసుపత్రికి వెళ్లడానికి సహాయం',
          description: 'Get help when you need to visit a hospital or clinic.',
          keywords: ['hospital', 'clinic', 'doctor', 'ఆసుపత్రి', 'హాస్పిటల్'],
        },
        {
          title: 'Transport Assistance',
          telugu: 'ప్రయాణ సౌకర్యం',
          description: 'Find support with travelling to your healthcare visit.',
          keywords: ['transport', 'travel', 'vehicle', 'bus', 'ప్రయాణం', 'వాహనం'],
        },
        {
          title: 'Someone to Accompany You',
          telugu: 'మీతో పాటు వచ్చే వ్యక్తి',
          description: 'Request someone to accompany you during your visit.',
          keywords: ['accompany', 'someone', 'person', 'companion', 'తోడు', 'వ్యక్తి'],
        },
      ]
    : [
        {
          title: 'Pregnancy Check-up Support',
          telugu: 'గర్భధారణ పరీక్షలకు సహాయం',
          description: 'Keep track of your pregnancy healthcare follow-ups.',
          keywords: ['checkup', 'check-up', 'pregnancy', 'pregnant', 'గర్భం', 'పరీక్ష'],
        },
        {
          title: 'Transport Assistance',
          telugu: 'ప్రయాణ సౌకర్యం',
          description: 'Find support with travelling to your check-up.',
          keywords: ['transport', 'travel', 'vehicle', 'bus', 'ప్రయాణం', 'వాహనం'],
        },
        {
          title: 'Accompaniment Support',
          telugu: 'మీతో పాటు వచ్చే వ్యక్తి',
          description: 'Get help arranging someone to accompany you.',
          keywords: ['accompany', 'someone', 'person', 'companion', 'తోడు', 'వ్యక్తి'],
        },
      ]

  const [selectedOption, setSelectedOption] = useState(null)
  const [listening, setListening] = useState(false)
  const [requestConfirmed, setRequestConfirmed] = useState(false)
  const [status, setStatus] = useState('మీకు ఏ విధంగా సహాయపడగలం?')

  const recognitionRef = useRef(null)
  const listeningRef = useRef(false)
  const transcriptRef = useRef('')
  const silenceTimerRef = useRef(null)
  const maxTimerRef = useRef(null)

  const clearTimers = () => {
    clearTimeout(silenceTimerRef.current)
    clearTimeout(maxTimerRef.current)
  }

  const speak = (text, onEnd) => {
    speakTelugu(text, onEnd, 0.85)
  }

  const stopListening = () => {
    listeningRef.current = false
    clearTimers()
    setListening(false)

    if (recognitionRef.current) {
      const recognition = recognitionRef.current
      recognitionRef.current = null

      try {
        recognition.stop()
      } catch (error) {
        // Recognition may already have stopped.
      }
    }
  }

  const selectOption = (option) => {
    stopListening()
    setSelectedOption(option)
    setStatus('మీ అభ్యర్థనను నిర్ధారించండి')

    speak(
      `మీకు ${option.title} కావాలని అర్థమైంది. ఇది సరైనదేనా? అవును లేదా కాదు అని చెప్పండి.`,
      () => startListening('confirm')
    )
  }

  const findOption = (transcript) => {
    const spoken = transcript.toLowerCase()

    return supportOptions.find((option) =>
      option.keywords.some((keyword) =>
        spoken.includes(keyword.toLowerCase())
      )
    )
  }

  const processTranscript = (mode, transcript) => {
    const spoken = transcript.toLowerCase()

    if (mode === 'select') {
      const matchedOption = findOption(transcript)

      if (matchedOption) {
        selectOption(matchedOption)
      } else {
        setStatus('మీ అభ్యర్థన అర్థం కాలేదు. మరోసారి ప్రయత్నించండి.')

        speak(
          'క్షమించండి, మీ అభ్యర్థన అర్థం కాలేదు. ఆసుపత్రి సహాయం, ప్రయాణ సహాయం లేదా తోడు కావాలని చెప్పండి.',
          () => startListening('select')
        )
      }

      return
    }

    const saidYes =
      spoken.includes('అవును') ||
      spoken.includes('సరే') ||
      spoken.includes('yes') ||
      spoken.includes('correct')

    const saidNo =
      spoken.includes('కాదు') ||
      spoken.includes('వద్దు') ||
      spoken.includes('తప్పు') ||
      spoken.includes('మళ్లీ') ||
      spoken.includes('మళ్ళీ') ||
      spoken.includes('no') ||
      spoken.includes('wrong')

    if (saidYes) {
      stopListening()
      setRequestConfirmed(true)
      setStatus('మీ అభ్యర్థన నమోదు చేయబడింది')

      speak(
        'ధన్యవాదాలు. మీ అభ్యర్థన నమోదు చేయబడింది. మీకు సహాయం అందించడానికి సమన్వయం చేయబడుతుంది.'
      )
    } else if (saidNo) {
      stopListening()
      setSelectedOption(null)
      setStatus('మరోసారి సహాయం ఎంచుకోండి')

      speak('సరే. దయచేసి మీకు కావలసిన సహాయాన్ని మరోసారి ఎంచుకోండి.')
    } else {
      setStatus('దయచేసి అవును లేదా కాదు అని చెప్పండి.')

      speak(
        'దయచేసి అవును లేదా కాదు అని చెప్పండి.',
        () => startListening('confirm')
      )
    }
  }

  const startListening = (mode = 'select') => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setStatus('ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు.')
      speak('వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి ఒక ఎంపికను నొక్కండి.')
      return
    }

    stopListening()
    window.speechSynthesis.cancel()

    transcriptRef.current = ''
    listeningRef.current = true
    setListening(true)

    setStatus(
      mode === 'select'
        ? 'మీకు ఏ సహాయం కావాలో చెప్పండి...'
        : 'మీ సమాధానం కోసం ఎదురుచూస్తున్నాము...'
    )

    const finishListening = () => {
      if (!listeningRef.current) return

      const transcript = transcriptRef.current.trim()
      stopListening()

      if (!transcript) {
        setStatus('మీ మాటలు వినిపించలేదు. మళ్లీ ప్రయత్నించండి.')

        speak(
          'మీ మాటలు వినిపించలేదు. దయచేసి మరోసారి చెప్పండి.',
          () => startListening(mode)
        )
        return
      }

      processTranscript(mode, transcript)
    }

    const recognition = new SpeechRecognition()

    recognition.lang = 'te-IN'
    recognition.continuous = true
    recognition.interimResults = true

    recognitionRef.current = recognition

    recognition.onresult = (event) => {
      let interimTranscript = ''

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const text = event.results[i][0].transcript.trim()

        if (event.results[i].isFinal) {
          transcriptRef.current += ' ' + text
        } else {
          interimTranscript += ' ' + text
        }
      }

      if (transcriptRef.current.trim() || interimTranscript.trim()) {
        clearTimeout(silenceTimerRef.current)

        silenceTimerRef.current = setTimeout(
          finishListening,
          2200
        )
      }
    }

    recognition.onerror = (event) => {
      if (
        event.error === 'not-allowed' ||
        event.error === 'service-not-allowed'
      ) {
        stopListening()
        setStatus('మైక్రోఫోన్ అనుమతి అవసరం.')
        speak('దయచేసి మైక్రోఫోన్ ఉపయోగించడానికి అనుమతి ఇవ్వండి.')
      }
    }

    recognition.onend = () => {
      if (!listeningRef.current) return

      if (transcriptRef.current.trim()) {
        clearTimeout(silenceTimerRef.current)

        silenceTimerRef.current = setTimeout(
          finishListening,
          1800
        )
      }
    }

    maxTimerRef.current = setTimeout(finishListening, 10000)

    try {
      recognition.start()
    } catch (error) {
      stopListening()
      setStatus('మైక్రోఫోన్ ప్రారంభించలేకపోయాము. మళ్లీ ప్రయత్నించండి.')
    }
  }

  // Stop dashboard listening when the dashboard closes.
  useEffect(() => {
    return () => {
      stopListening()
      window.speechSynthesis.cancel()
    }
  }, [])

  return (
    <div className="dashboard-page">
      <div className="dashboard-card">
        <h1>నమస్కారం!</h1>
        <h2>Welcome to PalikeThodu</h2>

        <div className="dashboard-welcome">
          <h3>
            {isElderly
              ? 'Elderly Support Dashboard'
              : 'Pregnancy Support Dashboard'}
          </h3>

          <p>
            {isElderly
              ? 'వృద్ధుల సహాయ విభాగానికి స్వాగతం'
              : 'గర్భిణీ స్త్రీల సహాయ విభాగానికి స్వాగతం'}
          </p>
        </div>

        <div className="dashboard-profile">
          <h3>Your Details / మీ వివరాలు</h3>

          <p>
            <strong>Name:</strong> {bilingualValue(answers.name)}
          </p>

          <p>
            <strong>Age:</strong> {answers.age || 'Not provided'}
          </p>

          <p>
            <strong>Village:</strong> {bilingualValue(answers.village)}
          </p>
        </div>

        {!requestConfirmed ? (
          <>
            <h3 className="dashboard-section-title">
              How can we help you?
            </h3>

            <p className="dashboard-telugu">
              మీకు ఏ విధంగా సహాయపడగలం?
            </p>

            <div className="dashboard-voice-section">
              <button
                className={`dashboard-mic-button ${
                  listening ? 'is-listening' : ''
                }`}
                onClick={() => {
                  if (listening) {
                    stopListening()
                    setStatus('వాయిస్ వినడం ఆపివేయబడింది')
                  } else {
                    startListening(selectedOption ? 'confirm' : 'select')
                  }
                }}
              >
                🎙
              </button>

              <h4>
                {listening
                  ? 'Listening... / వింటున్నాము...'
                  : 'Speak your request / మీ అవసరాన్ని చెప్పండి'}
              </h4>

              <p className="dashboard-status">{status}</p>
            </div>

            <div className="dashboard-or-divider">
              OR SELECT AN OPTION
            </div>

            <div className="dashboard-options">
              {supportOptions.map((option, index) => (
                <button
                  className={`dashboard-option ${
                    selectedOption?.title === option.title
                      ? 'selected'
                      : ''
                  }`}
                  key={index}
                  onClick={() => selectOption(option)}
                >
                  <h4>{option.title}</h4>
                  <p className="option-telugu">{option.telugu}</p>
                  <p className="option-description">{option.description}</p>
                </button>
              ))}
            </div>

            {selectedOption && (
              <div className="dashboard-confirmation">
                <h3>Confirm your request / మీ అభ్యర్థనను నిర్ధారించండి</h3>

                <p>{selectedOption.title}</p>
                <p className="option-telugu">{selectedOption.telugu}</p>

                <div className="dashboard-confirm-buttons">
                  <button
                    className="confirm-yes"
                    onClick={() => {
                      stopListening()
                      setRequestConfirmed(true)
                      setStatus('మీ అభ్యర్థన నమోదు చేయబడింది')
                      speak(
                        'ధన్యవాదాలు. మీ అభ్యర్థన నమోదు చేయబడింది. మీకు సహాయం అందించడానికి సమన్వయం చేయబడుతుంది.'
                      )
                    }}
                  >
                    అవును / Yes
                  </button>

                  <button
                    className="confirm-no"
                    onClick={() => {
                      stopListening()
                      setSelectedOption(null)
                      setStatus('మరోసారి సహాయం ఎంచుకోండి')
                      speak('సరే. మరోసారి సహాయం ఎంచుకోండి.')
                    }}
                  >
                    కాదు / No
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="request-success">
            <div className="success-icon">✓</div>

            <h2>Request Recorded!</h2>
            <h3>మీ అభ్యర్థన నమోదు చేయబడింది</h3>

            <p>Your selected support request:</p>
            <h3>{selectedOption?.title}</h3>
            <p className="option-telugu">{selectedOption?.telugu}</p>

            <p>
              PalikeThodu will help coordinate the required support.
            </p>

            <p className="demo-note">
              Demo: This request is recorded on this screen only.
              No real notification has been sent.
            </p>
          </div>
        )}

        <p className="dashboard-note">
          PalikeThodu helps coordinate healthcare visit support.
        </p>
      </div>
    </div>
  )
}

function RegistrationPage() {
  const questions = [
    {
      key: 'name',
      prompt: 'నమస్కారం! మీ పేరు చెప్పగలరా?',
      question: 'మీ పేరు చెప్పండి',
      english: 'Please tell us your name',
    },
    {
      key: 'age',
      prompt: 'మీ వయస్సు ఎంత?',
      question: 'మీ వయస్సు చెప్పండి',
      english: 'Please tell us your age',
    },
    {
      key: 'village',
      prompt: 'మీరు ఏ గ్రామంలో నివసిస్తున్నారు?',
      question: 'మీ గ్రామం పేరు చెప్పండి',
      english: 'Which village do you live in?',
    },
    {
      key: 'category',
      prompt:
        'మీరు వృద్ధుల సహాయం కోసం వచ్చారా, లేక గర్భిణీ స్త్రీల సహాయం కోసం వచ్చారా?',
      question: 'మీకు ఏ రకమైన సహాయం కావాలి?',
      english:
        'Are you looking for elderly support or pregnancy support?',
    },
  ]

  const [step, setStep] = useState(0)
  const [started, setStarted] = useState(false)

  const [answers, setAnswers] = useState({
    name: '',
    age: '',
    village: '',
    category: '',
  })

  const [currentAnswer, setCurrentAnswer] = useState('')
  const [listening, setListening] = useState(false)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [status, setStatus] = useState(
    'వాయిస్ నమోదు ప్రారంభించడానికి బటన్ నొక్కండి'
  )

  const answersRef = useRef({
    name: '',
    age: '',
    village: '',
    category: '',
  })

  const currentAnswerRef = useRef('')

  const recognitionRef = useRef(null)
  const listeningRef = useRef(false)
  const transcriptRef = useRef('')

  const silenceTimerRef = useRef(null)
  const maxTimerRef = useRef(null)
  const restartTimerRef = useRef(null)

  const clearListeningTimers = () => {
    clearTimeout(silenceTimerRef.current)
    clearTimeout(maxTimerRef.current)
    clearTimeout(restartTimerRef.current)
  }

  const speak = (text, onEnd) => {
    speakTelugu(text, onEnd, 0.85)
  }

  const startListening = (mode, questionIndex = step) => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setStatus('ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు.')
      return
    }

    window.speechSynthesis.cancel()
    clearListeningTimers()

    transcriptRef.current = ''
    listeningRef.current = true

    if (mode === 'answer') {
      currentAnswerRef.current = ''
      setCurrentAnswer('')
    }

    setListening(true)

    setStatus(
      mode === 'answer'
        ? 'మీ మాటలు వింటున్నాము...'
        : 'మీ సమాధానం కోసం ఎదురుచూస్తున్నాము...'
    )

    const finishListening = () => {
      if (!listeningRef.current) return

      listeningRef.current = false
      clearListeningTimers()

      if (recognitionRef.current) {
        const oldRecognition = recognitionRef.current
        recognitionRef.current = null

        try {
          oldRecognition.stop()
        } catch (error) {
          // Recognition may already have stopped.
        }
      }

      setListening(false)

      const transcript = transcriptRef.current.trim()

      if (!transcript) {
        if (mode === 'answer') {
          setStatus('మీ మాటలు వినిపించలేదు. మళ్లీ ప్రయత్నిద్దాం.')

          speak(
            'మీ మాటలు వినిపించలేదు. దయచేసి మరోసారి చెప్పండి.',
            () => startListening('answer', questionIndex)
          )
        } else {
          speak(
            'దయచేసి అవును లేదా కాదు అని చెప్పండి.',
            () => startListening('confirm', questionIndex)
          )
        }

        return
      }

      if (mode === 'answer') {
        let answer = transcript

        if (questions[questionIndex].key === 'category') {
          const spoken = transcript.toLowerCase()

          if (
            spoken.includes('వృద్ధ') ||
            spoken.includes('ముసలి') ||
            spoken.includes('elderly')
          ) {
            answer = 'Elderly Support'
          } else if (
            spoken.includes('గర్భ') ||
            spoken.includes('pregnant')
          ) {
            answer = 'Pregnancy Support'
          }
        }

        currentAnswerRef.current = answer
        setCurrentAnswer(answer)

        setAwaitingConfirmation(true)
        setStatus('మీ సమాధానాన్ని నిర్ధారించండి')

        speak(
          `మీరు చెప్పింది ${answer}. ఇది సరైనదేనా? అవును లేదా కాదు అని చెప్పండి.`,
          () => startListening('confirm', questionIndex)
        )
      } else {
        const spoken = transcript.toLowerCase()

        const saidYes =
          spoken.includes('అవును') ||
          spoken.includes('సరే') ||
          spoken.includes('yes') ||
          spoken.includes('correct')

        const saidNo =
          spoken.includes('కాదు') ||
          spoken.includes('వద్దు') ||
          spoken.includes('తప్పు') ||
          spoken.includes('మళ్లీ') ||
          spoken.includes('మళ్ళీ') ||
          spoken.includes('no') ||
          spoken.includes('wrong')

        if (saidYes) {
          const key = questions[questionIndex].key
          const confirmedAnswer = currentAnswerRef.current

          const updatedAnswers = {
            ...answersRef.current,
            [key]: confirmedAnswer,
          }

          answersRef.current = updatedAnswers
          setAnswers(updatedAnswers)

          setAwaitingConfirmation(false)
          currentAnswerRef.current = ''
          setCurrentAnswer('')

          if (questionIndex < questions.length - 1) {
            const nextStep = questionIndex + 1

            setStep(nextStep)
            setStatus('తదుపరి ప్రశ్న...')

            speak(
              questions[nextStep].prompt,
              () => startListening('answer', nextStep)
            )
          } else {
            setCompleted(true)
            setStatus('నమోదు పూర్తయింది')

            speak('ధన్యవాదాలు! మీ వివరాలు నమోదు చేయబడ్డాయి.')
          }
        } else if (saidNo) {
          setAwaitingConfirmation(false)

          currentAnswerRef.current = ''
          setCurrentAnswer('')

          setStatus('మళ్లీ ప్రయత్నిద్దాం...')

          speak(
            questions[questionIndex].prompt,
            () => startListening('answer', questionIndex)
          )
        } else {
          speak(
            'దయచేసి అవును లేదా కాదు అని చెప్పండి.',
            () => startListening('confirm', questionIndex)
          )
        }
      }
    }

    const createRecognition = () => {
      if (!listeningRef.current) return

      const recognition = new SpeechRecognition()

      recognition.lang = 'te-IN'
      recognition.continuous = true
      recognition.interimResults = true

      recognitionRef.current = recognition

      recognition.onresult = (event) => {
        let interimTranscript = ''

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          const text = event.results[i][0].transcript.trim()

          if (event.results[i].isFinal) {
            transcriptRef.current += ' ' + text
          } else {
            interimTranscript += ' ' + text
          }
        }

        const displayedText = (
          transcriptRef.current + ' ' + interimTranscript
        ).trim()

        if (displayedText) {
          setCurrentAnswer(displayedText)

          clearTimeout(silenceTimerRef.current)

          silenceTimerRef.current = setTimeout(
            finishListening,
            2200
          )
        }
      }

      recognition.onerror = (event) => {
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          listeningRef.current = false
          clearListeningTimers()
          setListening(false)

          setStatus('మైక్రోఫోన్ అనుమతి అవసరం.')

          speak('మైక్రోఫోన్ ఉపయోగించడానికి అనుమతి ఇవ్వండి.')
        }
      }

      recognition.onend = () => {
        if (!listeningRef.current) return

        if (transcriptRef.current.trim()) {
          clearTimeout(silenceTimerRef.current)

          silenceTimerRef.current = setTimeout(
            finishListening,
            2000
          )
        } else {
          restartTimerRef.current = setTimeout(
            createRecognition,
            300
          )
        }
      }

      try {
        recognition.start()
      } catch (error) {
        restartTimerRef.current = setTimeout(
          createRecognition,
          400
        )
      }
    }

    maxTimerRef.current = setTimeout(finishListening, 10000)

    createRecognition()
  }

  // Start the bilingual greeting after the user clicks the button.
  const startRegistration = () => {
    if (started) return

    setStarted(true)

    speakBilingualGreeting(
      () => startListening('answer', 0)
    )
  }

  // Clean up when registration closes.
  useEffect(() => {
    return () => {
      listeningRef.current = false
      clearListeningTimers()

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (error) {
          // Recognition may already have stopped.
        }
      }

      window.speechSynthesis.cancel()
    }
  }, [])

  // Automatically open the correct dashboard after registration.
  if (completed) {
    return <SupportDashboard answers={answers} />
  }

  return (
    <div className="registration-page">
      <div className="registration-card">
        <h1>నమస్కారం!</h1>
        <h2>Welcome to PalikeThodu</h2>

        <p className="question-telugu">
          {questions[step].question}
        </p>

        <p className="question-english">
          {questions[step].english}
        </p>

        {!started && (
          <button
            type="button"
            onClick={startRegistration}
            style={{
              margin: '24px auto',
              padding: '15px 32px',
              border: 'none',
              borderRadius: '12px',
              background: '#087f6b',
              color: '#ffffff',
              fontSize: '17px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'block',
            }}
          >
            🎙 ప్రారంభించండి / Start Voice Registration
          </button>
        )}

        <p className="progress-text">
          {step + 1} / {questions.length}
        </p>

        <div
          className={`voice-orb ${listening ? 'is-listening' : ''}`}
        >
          <span>🎙</span>
        </div>

        <p className="voice-status">{status}</p>

        {currentAnswer && (
          <div className="spoken-answer">
            <strong>మీ సమాధానం / Your response</strong>
            <p>{currentAnswer}</p>
          </div>
        )}

        {started && (
          <>
            <p className="voice-help">
              దయచేసి మైక్రోఫోన్ దగ్గర మాట్లాడండి
            </p>

            <p className="voice-help-english">
              Please speak clearly near the microphone
            </p>
          </>
        )}
      </div>
    </div>
  )
}

function App() {
  const [stage, setStage] = useState('intro')

  useEffect(() => {
    const transitionTimer = setTimeout(() => {
      setStage('transition')
    }, 4500)

    const homeTimer = setTimeout(() => {
      setStage('home')
    }, 6000)

    return () => {
      clearTimeout(transitionTimer)
      clearTimeout(homeTimer)
    }
  }, [])

  return (
    <>
      {stage !== 'home' && (
        <SplashScreen exiting={stage === 'transition'} />
      )}

      {stage !== 'intro' && (
        <div
          className={`main-app-screen ${
            stage === 'transition' ? 'is-entering' : ''
          }`}
        >
          <RegistrationPage />
        </div>
      )}
    </>
  )
}

export default App

import { useEffect, useState, useRef } from 'react'
import './App.css'

// Use Microsoft Shruti Natural Telugu voice when available.
function speakTelugu(text, onEnd, rate = 0.85) {
  const synth = window.speechSynthesis

  synth.cancel()

  let hasStarted = false

  const speakNow = () => {
    if (hasStarted) return

    const voices = synth.getVoices()

    if (!voices.length) return

    hasStarted = true
    synth.removeEventListener('voiceschanged', speakNow)

    const shruti = voices.find(
      voice =>
        (voice.name.includes('శ్రుతి') ||
          /shruti/i.test(voice.name)) &&
        voice.lang === 'te-IN'
    )

    const teluguVoice = shruti || voices.find(
      voice => voice.lang === 'te-IN'
    )

    const message = new SpeechSynthesisUtterance(text)

    message.lang = 'te-IN'
    message.rate = rate
    message.pitch = 1
    message.volume = 1

    if (teluguVoice) {
      message.voice = teluguVoice
    }

    message.onend = () => {
      if (onEnd) {
        setTimeout(onEnd, 350)
      }
    }

    synth.speak(message)
  }

  speakNow()

  if (!hasStarted) {
    synth.addEventListener('voiceschanged', speakNow)

    setTimeout(() => {
      if (!hasStarted) {
        synth.removeEventListener('voiceschanged', speakNow)

        const message = new SpeechSynthesisUtterance(text)
        message.lang = 'te-IN'
        message.rate = rate
        message.pitch = 1
        message.volume = 1

        message.onend = () => {
          if (onEnd) setTimeout(onEnd, 350)
        }

        synth.speak(message)
      }
    }, 1500)
  }
}

// Convert Telugu script into approximate English spelling.
function teluguToEnglish(text) {
  const vowels = {
    'అ': 'a', 'ఆ': 'aa', 'ఇ': 'i', 'ఈ': 'ee',
    'ఉ': 'u', 'ఊ': 'oo', 'ఋ': 'ru',
    'ఎ': 'e', 'ఏ': 'e', 'ఐ': 'ai',
    'ఒ': 'o', 'ఓ': 'o', 'ఔ': 'au',
  }

  const consonants = {
    'క': 'k', 'ఖ': 'kh', 'గ': 'g', 'ఘ': 'gh', 'ఙ': 'ng',
    'చ': 'ch', 'ఛ': 'chh', 'జ': 'j', 'ఝ': 'jh', 'ఞ': 'ny',
    'ట': 't', 'ఠ': 'th', 'డ': 'd', 'ఢ': 'dh', 'ణ': 'n',
    'త': 't', 'థ': 'th', 'ద': 'd', 'ధ': 'dh', 'న': 'n',
    'ప': 'p', 'ఫ': 'ph', 'బ': 'b', 'భ': 'bh', 'మ': 'm',
    'య': 'y', 'ర': 'r', 'ల': 'l', 'వ': 'v',
    'శ': 'sh', 'ష': 'sh', 'స': 's', 'హ': 'h',
    'ళ': 'l', 'ఱ': 'r',
  }

  const vowelSigns = {
    'ా': 'a', 'ి': 'i', 'ీ': 'ee',
    'ు': 'u', 'ూ': 'oo', 'ృ': 'ru',
    'ె': 'e', 'ే': 'e', 'ై': 'ai',
    'ొ': 'o', 'ో': 'o', 'ౌ': 'au',
  }

  const characters = Array.from(text)
  let result = ''

  for (let i = 0; i < characters.length; i++) {
    const char = characters[i]

    if (consonants[char]) {
      result += consonants[char]
      const next = characters[i + 1]

      if (vowelSigns[next]) {
        result += vowelSigns[next]
        i++
      } else if (next === '్') {
        i++
      } else {
        result += 'a'
      }
    } else if (vowels[char]) {
      result += vowels[char]
    } else if (char === 'ం') {
      result += 'm'
    } else if (char === 'ః') {
      result += 'h'
    } else {
      result += char
    }
  }

  return result.charAt(0).toUpperCase() + result.slice(1)
}

// Display English transliteration first and Telugu original second.
function bilingualValue(value) {
  if (!value) return 'Not provided'

  const hasTelugu = /[\u0C00-\u0C7F]/.test(value)

  if (hasTelugu) {
    return `${teluguToEnglish(value)} / ${value}`
  }

  return value
}

function BrandMark() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <path
          d="M9 24h4l4-9 6 18 6-18 4 9h6"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function SplashScreen({ exiting }) {
  return (
    <section className={`splash-screen ${exiting ? 'is-exiting' : ''}`}>
      <div className="splash-content">
        <div className="splash-logo">
          <img
            src="/palikethodu-logo.png"
            alt="PalikeThodu"
          />
        </div>
      </div>
    </section>
  )
}

// Dashboard for elderly and pregnancy support users.
function SupportDashboard({ answers }) {
  const isElderly = answers.category === 'Elderly Support'

  const supportOptions = isElderly
    ? [
        {
          title: 'Hospital Visit Support',
          telugu: 'ఆసుపత్రికి వెళ్లడానికి సహాయం',
          description: 'Get help when you need to visit a hospital or clinic.',
          keywords: ['hospital', 'clinic', 'doctor', 'ఆసుపత్రి', 'హాస్పిటల్'],
        },
        {
          title: 'Transport Assistance',
          telugu: 'ప్రయాణ సౌకర్యం',
          description: 'Find support with travelling to your healthcare visit.',
          keywords: ['transport', 'travel', 'vehicle', 'bus', 'ప్రయాణం', 'వాహనం'],
        },
        {
          title: 'Someone to Accompany You',
          telugu: 'మీతో పాటు వచ్చే వ్యక్తి',
          description: 'Request someone to accompany you during your visit.',
          keywords: ['accompany', 'someone', 'person', 'companion', 'తోడు', 'వ్యక్తి'],
        },
      ]
    : [
        {
          title: 'Pregnancy Check-up Support',
          telugu: 'గర్భధారణ పరీక్షలకు సహాయం',
          description: 'Keep track of your pregnancy healthcare follow-ups.',
          keywords: ['checkup', 'check-up', 'pregnancy', 'pregnant', 'గర్భం', 'పరీక్ష'],
        },
        {
          title: 'Transport Assistance',
          telugu: 'ప్రయాణ సౌకర్యం',
          description: 'Find support with travelling to your check-up.',
          keywords: ['transport', 'travel', 'vehicle', 'bus', 'ప్రయాణం', 'వాహనం'],
        },
        {
          title: 'Accompaniment Support',
          telugu: 'మీతో పాటు వచ్చే వ్యక్తి',
          description: 'Get help arranging someone to accompany you.',
          keywords: ['accompany', 'someone', 'person', 'companion', 'తోడు', 'వ్యక్తి'],
        },
      ]

  const [selectedOption, setSelectedOption] = useState(null)
  const [listening, setListening] = useState(false)
  const [requestConfirmed, setRequestConfirmed] = useState(false)
  const [status, setStatus] = useState('మీకు ఏ విధంగా సహాయపడగలం?')

  const recognitionRef = useRef(null)
  const listeningRef = useRef(false)
  const transcriptRef = useRef('')
  const silenceTimerRef = useRef(null)
  const maxTimerRef = useRef(null)

  const clearTimers = () => {
    clearTimeout(silenceTimerRef.current)
    clearTimeout(maxTimerRef.current)
  }

  const speak = (text, onEnd) => {
    speakTelugu(text, onEnd, 0.85)
  }

  const stopListening = () => {
    listeningRef.current = false
    clearTimers()
    setListening(false)

    if (recognitionRef.current) {
      const recognition = recognitionRef.current
      recognitionRef.current = null

      try {
        recognition.stop()
      } catch (error) {
        // Recognition may already have stopped.
      }
    }
  }

  const selectOption = (option) => {
    stopListening()
    setSelectedOption(option)
    setStatus('మీ అభ్యర్థనను నిర్ధారించండి')

    speak(
      `మీకు ${option.title} కావాలని అర్థమైంది. ఇది సరైనదేనా? అవును లేదా కాదు అని చెప్పండి.`,
      () => startListening('confirm')
    )
  }

  const findOption = (transcript) => {
    const spoken = transcript.toLowerCase()

    return supportOptions.find((option) =>
      option.keywords.some((keyword) =>
        spoken.includes(keyword.toLowerCase())
      )
    )
  }

  const processTranscript = (mode, transcript) => {
    const spoken = transcript.toLowerCase()

    if (mode === 'select') {
      const matchedOption = findOption(transcript)

      if (matchedOption) {
        selectOption(matchedOption)
      } else {
        setStatus('మీ అభ్యర్థన అర్థం కాలేదు. మరోసారి ప్రయత్నించండి.')

        speak(
          'క్షమించండి, మీ అభ్యర్థన అర్థం కాలేదు. ఆసుపత్రి సహాయం, ప్రయాణ సహాయం లేదా తోడు కావాలని చెప్పండి.',
          () => startListening('select')
        )
      }

      return
    }

    const saidYes =
      spoken.includes('అవును') ||
      spoken.includes('సరే') ||
      spoken.includes('yes') ||
      spoken.includes('correct')

    const saidNo =
      spoken.includes('కాదు') ||
      spoken.includes('వద్దు') ||
      spoken.includes('తప్పు') ||
      spoken.includes('మళ్లీ') ||
      spoken.includes('మళ్ళీ') ||
      spoken.includes('no') ||
      spoken.includes('wrong')

    if (saidYes) {
      stopListening()
      setRequestConfirmed(true)
      setStatus('మీ అభ్యర్థన నమోదు చేయబడింది')

      speak(
        'ధన్యవాదాలు. మీ అభ్యర్థన నమోదు చేయబడింది. మీకు సహాయం అందించడానికి సమన్వయం చేయబడుతుంది.'
      )
    } else if (saidNo) {
      stopListening()
      setSelectedOption(null)
      setStatus('మరోసారి సహాయం ఎంచుకోండి')

      speak('సరే. దయచేసి మీకు కావలసిన సహాయాన్ని మరోసారి ఎంచుకోండి.')
    } else {
      setStatus('దయచేసి అవును లేదా కాదు అని చెప్పండి.')

      speak(
        'దయచేసి అవును లేదా కాదు అని చెప్పండి.',
        () => startListening('confirm')
      )
    }
  }

  const startListening = (mode = 'select') => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setStatus('ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు.')
      speak('వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి ఒక ఎంపికను నొక్కండి.')
      return
    }

    stopListening()
    window.speechSynthesis.cancel()

    transcriptRef.current = ''
    listeningRef.current = true
    setListening(true)

    setStatus(
      mode === 'select'
        ? 'మీకు ఏ సహాయం కావాలో చెప్పండి...'
        : 'మీ సమాధానం కోసం ఎదురుచూస్తున్నాము...'
    )

    const finishListening = () => {
      if (!listeningRef.current) return

      const transcript = transcriptRef.current.trim()
      stopListening()

      if (!transcript) {
        setStatus('మీ మాటలు వినిపించలేదు. మళ్లీ ప్రయత్నించండి.')

        speak(
          'మీ మాటలు వినిపించలేదు. దయచేసి మరోసారి చెప్పండి.',
          () => startListening(mode)
        )
        return
      }

      processTranscript(mode, transcript)
    }

    const recognition = new SpeechRecognition()

    recognition.lang = 'te-IN'
    recognition.continuous = true
    recognition.interimResults = true

    recognitionRef.current = recognition

    recognition.onresult = (event) => {
      let interimTranscript = ''

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const text = event.results[i][0].transcript.trim()

        if (event.results[i].isFinal) {
          transcriptRef.current += ' ' + text
        } else {
          interimTranscript += ' ' + text
        }
      }

      if (transcriptRef.current.trim() || interimTranscript.trim()) {
        clearTimeout(silenceTimerRef.current)

        silenceTimerRef.current = setTimeout(
          finishListening,
          2200
        )
      }
    }

    recognition.onerror = (event) => {
      if (
        event.error === 'not-allowed' ||
        event.error === 'service-not-allowed'
      ) {
        stopListening()
        setStatus('మైక్రోఫోన్ అనుమతి అవసరం.')
        speak('దయచేసి మైక్రోఫోన్ ఉపయోగించడానికి అనుమతి ఇవ్వండి.')
      }
    }

    recognition.onend = () => {
      if (!listeningRef.current) return

      if (transcriptRef.current.trim()) {
        clearTimeout(silenceTimerRef.current)

        silenceTimerRef.current = setTimeout(
          finishListening,
          1800
        )
      }
    }

    maxTimerRef.current = setTimeout(finishListening, 10000)

    try {
      recognition.start()
    } catch (error) {
      stopListening()
      setStatus('మైక్రోఫోన్ ప్రారంభించలేకపోయాము. మళ్లీ ప్రయత్నించండి.')
    }
  }

  // Stop dashboard listening when the dashboard closes.
  useEffect(() => {
    return () => {
      stopListening()
      window.speechSynthesis.cancel()
    }
  }, [])

  return (
    <div className="dashboard-page">
      <div className="dashboard-card">
        <h1>నమస్కారం!</h1>
        <h2>Welcome to PalikeThodu</h2>

        <div className="dashboard-welcome">
          <h3>
            {isElderly
              ? 'Elderly Support Dashboard'
              : 'Pregnancy Support Dashboard'}
          </h3>

          <p>
            {isElderly
              ? 'వృద్ధుల సహాయ విభాగానికి స్వాగతం'
              : 'గర్భిణీ స్త్రీల సహాయ విభాగానికి స్వాగతం'}
          </p>
        </div>

        <div className="dashboard-profile">
          <h3>Your Details / మీ వివరాలు</h3>

          <p>
            <strong>Name:</strong> {bilingualValue(answers.name)}
          </p>

          <p>
            <strong>Age:</strong> {answers.age || 'Not provided'}
          </p>

          <p>
            <strong>Village:</strong> {bilingualValue(answers.village)}
          </p>
        </div>

        {!requestConfirmed ? (
          <>
            <h3 className="dashboard-section-title">
              How can we help you?
            </h3>

            <p className="dashboard-telugu">
              మీకు ఏ విధంగా సహాయపడగలం?
            </p>

            <div className="dashboard-voice-section">
              <button
                className={`dashboard-mic-button ${
                  listening ? 'is-listening' : ''
                }`}
                onClick={() => {
                  if (listening) {
                    stopListening()
                    setStatus('వాయిస్ వినడం ఆపివేయబడింది')
                  } else {
                    startListening(selectedOption ? 'confirm' : 'select')
                  }
                }}
              >
                🎙
              </button>

              <h4>
                {listening
                  ? 'Listening... / వింటున్నాము...'
                  : 'Speak your request / మీ అవసరాన్ని చెప్పండి'}
              </h4>

              <p className="dashboard-status">{status}</p>
            </div>

            <div className="dashboard-or-divider">
              OR SELECT AN OPTION
            </div>

            <div className="dashboard-options">
              {supportOptions.map((option, index) => (
                <button
                  className={`dashboard-option ${
                    selectedOption?.title === option.title
                      ? 'selected'
                      : ''
                  }`}
                  key={index}
                  onClick={() => selectOption(option)}
                >
                  <h4>{option.title}</h4>
                  <p className="option-telugu">{option.telugu}</p>
                  <p className="option-description">{option.description}</p>
                </button>
              ))}
            </div>

            {selectedOption && (
              <div className="dashboard-confirmation">
                <h3>Confirm your request / మీ అభ్యర్థనను నిర్ధారించండి</h3>

                <p>{selectedOption.title}</p>
                <p className="option-telugu">{selectedOption.telugu}</p>

                <div className="dashboard-confirm-buttons">
                  <button
                    className="confirm-yes"
                    onClick={() => {
                      stopListening()
                      setRequestConfirmed(true)
                      setStatus('మీ అభ్యర్థన నమోదు చేయబడింది')
                      speak(
                        'ధన్యవాదాలు. మీ అభ్యర్థన నమోదు చేయబడింది. మీకు సహాయం అందించడానికి సమన్వయం చేయబడుతుంది.'
                      )
                    }}
                  >
                    అవును / Yes
                  </button>

                  <button
                    className="confirm-no"
                    onClick={() => {
                      stopListening()
                      setSelectedOption(null)
                      setStatus('మరోసారి సహాయం ఎంచుకోండి')
                      speak('సరే. మరోసారి సహాయం ఎంచుకోండి.')
                    }}
                  >
                    కాదు / No
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="request-success">
            <div className="success-icon">✓</div>

            <h2>Request Recorded!</h2>
            <h3>మీ అభ్యర్థన నమోదు చేయబడింది</h3>

            <p>Your selected support request:</p>
            <h3>{selectedOption?.title}</h3>
            <p className="option-telugu">{selectedOption?.telugu}</p>

            <p>
              PalikeThodu will help coordinate the required support.
            </p>

            <p className="demo-note">
              Demo: This request is recorded on this screen only.
              No real notification has been sent.
            </p>
          </div>
        )}

        <p className="dashboard-note">
          PalikeThodu helps coordinate healthcare visit support.
        </p>
      </div>
    </div>
  )
}

function RegistrationPage() {
  const questions = [
    {
      key: 'name',
      prompt: 'నమస్కారం! మీ పేరు చెప్పగలరా?',
      question: 'మీ పేరు చెప్పండి',
      english: 'Please tell us your name',
    },
    {
      key: 'age',
      prompt: 'మీ వయస్సు ఎంత?',
      question: 'మీ వయస్సు చెప్పండి',
      english: 'Please tell us your age',
    },
    {
      key: 'village',
      prompt: 'మీరు ఏ గ్రామంలో నివసిస్తున్నారు?',
      question: 'మీ గ్రామం పేరు చెప్పండి',
      english: 'Which village do you live in?',
    },
    {
      key: 'category',
      prompt:
        'మీరు వృద్ధుల సహాయం కోసం వచ్చారా, లేక గర్భిణీ స్త్రీల సహాయం కోసం వచ్చారా?',
      question: 'మీకు ఏ రకమైన సహాయం కావాలి?',
      english:
        'Are you looking for elderly support or pregnancy support?',
    },
  ]

  const [step, setStep] = useState(0)
  const [started, setStarted] = useState(false)

  const [answers, setAnswers] = useState({
    name: '',
    age: '',
    village: '',
    category: '',
  })

  const [currentAnswer, setCurrentAnswer] = useState('')
  const [listening, setListening] = useState(false)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [status, setStatus] = useState(
    'వాయిస్ నమోదు ప్రారంభించడానికి బటన్ నొక్కండి'
  )

  const answersRef = useRef({
    name: '',
    age: '',
    village: '',
    category: '',
  })

  const currentAnswerRef = useRef('')

  const recognitionRef = useRef(null)
  const listeningRef = useRef(false)
  const transcriptRef = useRef('')

  const silenceTimerRef = useRef(null)
  const maxTimerRef = useRef(null)
  const restartTimerRef = useRef(null)

  const clearListeningTimers = () => {
    clearTimeout(silenceTimerRef.current)
    clearTimeout(maxTimerRef.current)
    clearTimeout(restartTimerRef.current)
  }

  const speak = (text, onEnd) => {
    speakTelugu(text, onEnd, 0.85)
  }

  const startListening = (mode, questionIndex = step) => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setStatus('ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు.')
      return
    }

    window.speechSynthesis.cancel()
    clearListeningTimers()

    transcriptRef.current = ''
    listeningRef.current = true

    if (mode === 'answer') {
      currentAnswerRef.current = ''
      setCurrentAnswer('')
    }

    setListening(true)

    setStatus(
      mode === 'answer'
        ? 'మీ మాటలు వింటున్నాము...'
        : 'మీ సమాధానం కోసం ఎదురుచూస్తున్నాము...'
    )

    const finishListening = () => {
      if (!listeningRef.current) return

      listeningRef.current = false
      clearListeningTimers()

      if (recognitionRef.current) {
        const oldRecognition = recognitionRef.current
        recognitionRef.current = null

        try {
          oldRecognition.stop()
        } catch (error) {
          // Recognition may already have stopped.
        }
      }

      setListening(false)

      const transcript = transcriptRef.current.trim()

      if (!transcript) {
        if (mode === 'answer') {
          setStatus('మీ మాటలు వినిపించలేదు. మళ్లీ ప్రయత్నిద్దాం.')

          speak(
            'మీ మాటలు వినిపించలేదు. దయచేసి మరోసారి చెప్పండి.',
            () => startListening('answer', questionIndex)
          )
        } else {
          speak(
            'దయచేసి అవును లేదా కాదు అని చెప్పండి.',
            () => startListening('confirm', questionIndex)
          )
        }

        return
      }

      if (mode === 'answer') {
        let answer = transcript

        if (questions[questionIndex].key === 'category') {
          const spoken = transcript.toLowerCase()

          if (
            spoken.includes('వృద్ధ') ||
            spoken.includes('ముసలి') ||
            spoken.includes('elderly')
          ) {
            answer = 'Elderly Support'
          } else if (
            spoken.includes('గర్భ') ||
            spoken.includes('pregnant')
          ) {
            answer = 'Pregnancy Support'
          }
        }

        currentAnswerRef.current = answer
        setCurrentAnswer(answer)

        setAwaitingConfirmation(true)
        setStatus('మీ సమాధానాన్ని నిర్ధారించండి')

        speak(
          `మీరు చెప్పింది ${answer}. ఇది సరైనదేనా? అవును లేదా కాదు అని చెప్పండి.`,
          () => startListening('confirm', questionIndex)
        )
      } else {
        const spoken = transcript.toLowerCase()

        const saidYes =
          spoken.includes('అవును') ||
          spoken.includes('సరే') ||
          spoken.includes('yes') ||
          spoken.includes('correct')

        const saidNo =
          spoken.includes('కాదు') ||
          spoken.includes('వద్దు') ||
          spoken.includes('తప్పు') ||
          spoken.includes('మళ్లీ') ||
          spoken.includes('మళ్ళీ') ||
          spoken.includes('no') ||
          spoken.includes('wrong')

        if (saidYes) {
          const key = questions[questionIndex].key
          const confirmedAnswer = currentAnswerRef.current

          const updatedAnswers = {
            ...answersRef.current,
            [key]: confirmedAnswer,
          }

          answersRef.current = updatedAnswers
          setAnswers(updatedAnswers)

          setAwaitingConfirmation(false)
          currentAnswerRef.current = ''
          setCurrentAnswer('')

          if (questionIndex < questions.length - 1) {
            const nextStep = questionIndex + 1

            setStep(nextStep)
            setStatus('తదుపరి ప్రశ్న...')

            speak(
              questions[nextStep].prompt,
              () => startListening('answer', nextStep)
            )
          } else {
            setCompleted(true)
            setStatus('నమోదు పూర్తయింది')

            speak('ధన్యవాదాలు! మీ వివరాలు నమోదు చేయబడ్డాయి.')
          }
        } else if (saidNo) {
          setAwaitingConfirmation(false)

          currentAnswerRef.current = ''
          setCurrentAnswer('')

          setStatus('మళ్లీ ప్రయత్నిద్దాం...')

          speak(
            questions[questionIndex].prompt,
            () => startListening('answer', questionIndex)
          )
        } else {
          speak(
            'దయచేసి అవును లేదా కాదు అని చెప్పండి.',
            () => startListening('confirm', questionIndex)
          )
        }
      }
    }

    const createRecognition = () => {
      if (!listeningRef.current) return

      const recognition = new SpeechRecognition()

      recognition.lang = 'te-IN'
      recognition.continuous = true
      recognition.interimResults = true

      recognitionRef.current = recognition

      recognition.onresult = (event) => {
        let interimTranscript = ''

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          const text = event.results[i][0].transcript.trim()

          if (event.results[i].isFinal) {
            transcriptRef.current += ' ' + text
          } else {
            interimTranscript += ' ' + text
          }
        }

        const displayedText = (
          transcriptRef.current + ' ' + interimTranscript
        ).trim()

        if (displayedText) {
          setCurrentAnswer(displayedText)

          clearTimeout(silenceTimerRef.current)

          silenceTimerRef.current = setTimeout(
            finishListening,
            2200
          )
        }
      }

      recognition.onerror = (event) => {
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          listeningRef.current = false
          clearListeningTimers()
          setListening(false)

          setStatus('మైక్రోఫోన్ అనుమతి అవసరం.')

          speak('మైక్రోఫోన్ ఉపయోగించడానికి అనుమతి ఇవ్వండి.')
        }
      }

      recognition.onend = () => {
        if (!listeningRef.current) return

        if (transcriptRef.current.trim()) {
          clearTimeout(silenceTimerRef.current)

          silenceTimerRef.current = setTimeout(
            finishListening,
            2000
          )
        } else {
          restartTimerRef.current = setTimeout(
            createRecognition,
            300
          )
        }
      }

      try {
        recognition.start()
      } catch (error) {
        restartTimerRef.current = setTimeout(
          createRecognition,
          400
        )
      }
    }

    maxTimerRef.current = setTimeout(finishListening, 10000)

    createRecognition()
  }

  // Start speech only after the user clicks the button.
  const startRegistration = () => {
    if (started) return

    setStarted(true)

    speak(
      'నమస్కారం! Welcome to PalikeThodu. మీ పేరు చెప్పగలరా?',
      () => startListening('answer', 0)
    )
  }

  // Clean up when registration closes.
  useEffect(() => {
    return () => {
      listeningRef.current = false
      clearListeningTimers()

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (error) {
          // Recognition may already have stopped.
        }
      }

      window.speechSynthesis.cancel()
    }
  }, [])

  // Automatically open the correct dashboard after registration.
  if (completed) {
    return <SupportDashboard answers={answers} />
  }

  return (
    <div className="registration-page">
      <div className="registration-card">
        <h1>నమస్కారం!</h1>
        <h2>Welcome to PalikeThodu</h2>

        <p className="question-telugu">
          {questions[step].question}
        </p>

        <p className="question-english">
          {questions[step].english}
        </p>

        {!started && (
          <button
            type="button"
            onClick={startRegistration}
            style={{
              margin: '24px auto',
              padding: '15px 32px',
              border: 'none',
              borderRadius: '12px',
              background: '#087f6b',
              color: '#ffffff',
              fontSize: '17px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'block',
            }}
          >
            🎙 ప్రారంభించండి / Start Voice Registration
          </button>
        )}

        <p className="progress-text">
          {step + 1} / {questions.length}
        </p>

        <div
          className={`voice-orb ${listening ? 'is-listening' : ''}`}
        >
          <span>🎙</span>
        </div>

        <p className="voice-status">{status}</p>

        {currentAnswer && (
          <div className="spoken-answer">
            <strong>మీ సమాధానం / Your response</strong>
            <p>{currentAnswer}</p>
          </div>
        )}

        {started && (
          <>
            <p className="voice-help">
              దయచేసి మైక్రోఫోన్ దగ్గర మాట్లాడండి
            </p>

            <p className="voice-help-english">
              Please speak clearly near the microphone
            </p>
          </>
        )}
      </div>
    </div>
  )
}

function App() {
  const [stage, setStage] = useState('intro')

  useEffect(() => {
    const transitionTimer = setTimeout(() => {
      setStage('transition')
    }, 4500)

    const homeTimer = setTimeout(() => {
      setStage('home')
    }, 6000)

    return () => {
      clearTimeout(transitionTimer)
      clearTimeout(homeTimer)
    }
  }, [])

  return (
    <>
      {stage !== 'home' && (
        <SplashScreen exiting={stage === 'transition'} />
      )}

      {stage !== 'intro' && (
        <div
          className={`main-app-screen ${
            stage === 'transition' ? 'is-entering' : ''
          }`}
        >
          <RegistrationPage />
        </div>
      )}
    </>
  )
}

export default App
