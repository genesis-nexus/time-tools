// TimeTools - Comprehensive Time Utilities
console.log('TimeTools script loaded successfully!');

class TimeTools {
    constructor() {
        console.log('TimeTools class initialized');
        this.init();
    }

    init() {
        this.setupThemeToggle();
        this.setupPomodoro();
        this.setupCountdown();
        this.setupTimer();
        this.setupStopwatch();
        this.setupEpochConverter();
        this.setupTimezone();
        this.setupHolidays();
        this.updateCurrentEpoch();
        this.setupNavigation();
        this.setupFullscreen();
        this.handleDirectNavigation();
    }

    // Theme Toggle
    setupThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = themeToggle.querySelector('.theme-icon');
        
        // Check for saved theme preference or default to light mode
        const currentTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        document.body.setAttribute('data-theme', currentTheme);
        themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';

        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            document.body.setAttribute('data-theme', newTheme);
            themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
            localStorage.setItem('theme', newTheme);
            
            // Force a repaint to ensure theme is applied
            document.body.style.display = 'none';
            document.body.offsetHeight; // Trigger reflow
            document.body.style.display = '';
        });
    }

    // Pomodoro Timer Functionality
    setupPomodoro() {
        const display = document.getElementById('pomodoroDisplay');
        const status = document.getElementById('pomodoroStatus');
        const sessionCount = document.getElementById('pomodoroSessionCount');
        const type = document.getElementById('pomodoroType');
        const startBtn = document.getElementById('startPomodoro');
        const pauseBtn = document.getElementById('pausePomodoro');
        const resetBtn = document.getElementById('resetPomodoro');
        const skipBtn = document.getElementById('skipPomodoro');

        const workDurationInput = document.getElementById('pomodoroWorkDuration');
        const shortBreakInput = document.getElementById('pomodoroShortBreak');
        const longBreakInput = document.getElementById('pomodoroLongBreak');
        const sessionsBeforeLongBreakInput = document.getElementById('pomodoroSessionsBeforeLongBreak');
        const autoStartInput = document.getElementById('pomodoroAutoStart');

        let interval = null;
        let timeLeft = 25 * 60; // seconds
        let isRunning = false;
        let currentSession = 1;
        let isWorkSession = true;
        let totalSessions = 4;

        const updateDisplay = () => {
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        };

        const updateStatus = () => {
            if (isWorkSession) {
                status.textContent = 'Work Session - Focus!';
                type.textContent = 'Work';
                type.style.background = 'var(--accent-primary)';
            } else {
                const isLongBreak = currentSession % parseInt(sessionsBeforeLongBreakInput.value) === 0;
                status.textContent = isLongBreak ? 'Long Break - Relax!' : 'Short Break - Rest!';
                type.textContent = isLongBreak ? 'Long Break' : 'Short Break';
                type.style.background = 'var(--accent-success)';
            }
            sessionCount.textContent = `${currentSession} / ${sessionsBeforeLongBreakInput.value}`;
        };

        const start = () => {
            isRunning = true;
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            skipBtn.disabled = false;

            interval = setInterval(() => {
                timeLeft--;
                updateDisplay();

                if (timeLeft <= 0) {
                    this.playNotificationSound();
                    clearInterval(interval);

                    if (isWorkSession) {
                        alert('Work session complete! Time for a break.');
                        currentSession++;
                        isWorkSession = false;
                        const isLongBreak = (currentSession - 1) % parseInt(sessionsBeforeLongBreakInput.value) === 0;
                        timeLeft = (isLongBreak ? parseInt(longBreakInput.value) : parseInt(shortBreakInput.value)) * 60;
                    } else {
                        alert('Break complete! Ready for the next work session?');
                        isWorkSession = true;
                        timeLeft = parseInt(workDurationInput.value) * 60;
                    }

                    updateStatus();
                    updateDisplay();
                    isRunning = false;
                    startBtn.disabled = false;
                    pauseBtn.disabled = true;

                    if (autoStartInput.checked) {
                        start();
                    }
                }
            }, 1000);
        };

        const pause = () => {
            isRunning = false;
            clearInterval(interval);
            startBtn.disabled = false;
            pauseBtn.disabled = true;
        };

        const reset = () => {
            pause();
            currentSession = 1;
            isWorkSession = true;
            timeLeft = parseInt(workDurationInput.value) * 60;
            skipBtn.disabled = true;
            updateStatus();
            updateDisplay();
        };

        const skip = () => {
            pause();
            if (isWorkSession) {
                currentSession++;
                isWorkSession = false;
                const isLongBreak = (currentSession - 1) % parseInt(sessionsBeforeLongBreakInput.value) === 0;
                timeLeft = (isLongBreak ? parseInt(longBreakInput.value) : parseInt(shortBreakInput.value)) * 60;
            } else {
                isWorkSession = true;
                timeLeft = parseInt(workDurationInput.value) * 60;
            }
            updateStatus();
            updateDisplay();
        };

        startBtn.addEventListener('click', start);
        pauseBtn.addEventListener('click', pause);
        resetBtn.addEventListener('click', reset);
        skipBtn.addEventListener('click', skip);

        // Update timer when settings change
        [workDurationInput, shortBreakInput, longBreakInput].forEach(input => {
            input.addEventListener('change', () => {
                if (!isRunning) {
                    timeLeft = parseInt(workDurationInput.value) * 60;
                    updateDisplay();
                }
            });
        });

        updateStatus();
        updateDisplay();
        pauseBtn.disabled = true;
        skipBtn.disabled = true;
    }

    // Countdown Timer Functionality
    setupCountdown() {
        const daysEl = document.getElementById('countdownDays');
        const hoursEl = document.getElementById('countdownHours');
        const minutesEl = document.getElementById('countdownMinutes');
        const secondsEl = document.getElementById('countdownSeconds');
        const eventNameInput = document.getElementById('countdownEventName');
        const dateInput = document.getElementById('countdownDate');
        const startBtn = document.getElementById('startCountdown');
        const resetBtn = document.getElementById('resetCountdown');
        const presetBtns = document.querySelectorAll('.preset-countdown-btn');

        let interval = null;
        let targetDate = null;

        const updateDisplay = () => {
            if (!targetDate) return;

            const now = new Date().getTime();
            const distance = targetDate - now;

            if (distance < 0) {
                clearInterval(interval);
                daysEl.textContent = '0';
                hoursEl.textContent = '00';
                minutesEl.textContent = '00';
                secondsEl.textContent = '00';
                alert(`${eventNameInput.value || 'Event'} has arrived!`);
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            daysEl.textContent = days.toString();
            hoursEl.textContent = hours.toString().padStart(2, '0');
            minutesEl.textContent = minutes.toString().padStart(2, '0');
            secondsEl.textContent = seconds.toString().padStart(2, '0');
        };

        const start = () => {
            const dateValue = dateInput.value;
            if (!dateValue) {
                alert('Please select a date and time for your countdown!');
                return;
            }

            targetDate = new Date(dateValue).getTime();

            if (interval) clearInterval(interval);
            updateDisplay();
            interval = setInterval(updateDisplay, 1000);

            startBtn.textContent = 'Update Countdown';
        };

        const reset = () => {
            if (interval) clearInterval(interval);
            targetDate = null;
            daysEl.textContent = '0';
            hoursEl.textContent = '00';
            minutesEl.textContent = '00';
            secondsEl.textContent = '00';
            eventNameInput.value = '';
            dateInput.value = '';
            startBtn.textContent = 'Start Countdown';
        };

        const setPreset = (preset) => {
            const now = new Date();
            const year = now.getFullYear();
            let presetDate;

            switch(preset) {
                case 'newyear':
                    presetDate = new Date(`${year + 1}-01-01T00:00:00`);
                    eventNameInput.value = `New Year ${year + 1}`;
                    break;
                case 'christmas':
                    presetDate = new Date(`${year}-12-25T00:00:00`);
                    if (presetDate < now) {
                        presetDate = new Date(`${year + 1}-12-25T00:00:00`);
                    }
                    eventNameInput.value = 'Christmas';
                    break;
                case 'halloween':
                    presetDate = new Date(`${year}-10-31T00:00:00`);
                    if (presetDate < now) {
                        presetDate = new Date(`${year + 1}-10-31T00:00:00`);
                    }
                    eventNameInput.value = 'Halloween';
                    break;
                case 'valentines':
                    presetDate = new Date(`${year}-02-14T00:00:00`);
                    if (presetDate < now) {
                        presetDate = new Date(`${year + 1}-02-14T00:00:00`);
                    }
                    eventNameInput.value = "Valentine's Day";
                    break;
            }

            // Format date for datetime-local input
            const localDate = new Date(presetDate.getTime() - presetDate.getTimezoneOffset() * 60000);
            dateInput.value = localDate.toISOString().slice(0, 16);
        };

        startBtn.addEventListener('click', start);
        resetBtn.addEventListener('click', reset);

        presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                setPreset(btn.dataset.preset);
            });
        });
    }

    // Timer Functionality
    setupTimer() {
        const timerDisplay = document.getElementById('timerDisplay');
        const startBtn = document.getElementById('startTimer');
        const pauseBtn = document.getElementById('pauseTimer');
        const resetBtn = document.getElementById('resetTimer');
        const customMinutes = document.getElementById('customMinutes');
        const customSeconds = document.getElementById('customSeconds');
        const presetBtns = document.querySelectorAll('.preset-btn');

        let timerInterval = null;
        let timeLeft = 0;
        let isRunning = false;

        // Preset buttons
        presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const minutes = parseInt(btn.dataset.minutes);
                timeLeft = minutes * 60;
                this.updateTimerDisplay();
                this.resetTimerState();
            });
        });

        // Custom timer inputs
        [customMinutes, customSeconds].forEach(input => {
            input.addEventListener('input', () => {
                const minutes = parseInt(customMinutes.value) || 0;
                const seconds = parseInt(customSeconds.value) || 0;
                timeLeft = minutes * 60 + seconds;
                this.updateTimerDisplay();
                this.resetTimerState();
            });
        });

        // Timer controls
        startBtn.addEventListener('click', () => {
            if (timeLeft > 0) {
                this.startTimer();
            }
        });

        pauseBtn.addEventListener('click', () => {
            this.pauseTimer();
        });

        resetBtn.addEventListener('click', () => {
            this.resetTimer();
        });

        // Timer methods
        this.startTimer = () => {
            if (timeLeft <= 0) return;
            
            isRunning = true;
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            timerDisplay.classList.add('timer-active');

            timerInterval = setInterval(() => {
                timeLeft--;
                this.updateTimerDisplay();
                
                if (timeLeft <= 0) {
                    this.timerComplete();
                }
            }, 1000);
        };

        this.pauseTimer = () => {
            isRunning = false;
            clearInterval(timerInterval);
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            timerDisplay.classList.remove('timer-active');
        };

        this.resetTimer = () => {
            this.pauseTimer();
            timeLeft = 0;
            this.updateTimerDisplay();
            this.resetTimerState();
        };

        this.resetTimerState = () => {
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            timerDisplay.classList.remove('timer-active');
        };

        this.updateTimerDisplay = () => {
            const hours = Math.floor(timeLeft / 3600);
            const minutes = Math.floor((timeLeft % 3600) / 60);
            const seconds = timeLeft % 60;
            
            timerDisplay.textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        };

        this.timerComplete = () => {
            this.pauseTimer();
            this.playNotificationSound();
            alert('Timer completed!');
        };

        this.playNotificationSound = () => {
            // Create a simple beep sound
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        };
    }

    // Stopwatch Functionality
    setupStopwatch() {
        const stopwatchDisplay = document.getElementById('stopwatchDisplay');
        const startBtn = document.getElementById('startStopwatch');
        const lapBtn = document.getElementById('lapStopwatch');
        const resetBtn = document.getElementById('resetStopwatch');
        const lapTimes = document.getElementById('lapTimes');

        let stopwatchInterval = null;
        let startTime = 0;
        let elapsedTime = 0;
        let isRunning = false;
        let lapCount = 0;

        startBtn.addEventListener('click', () => {
            if (!isRunning) {
                this.startStopwatch();
            } else {
                this.pauseStopwatch();
            }
        });

        lapBtn.addEventListener('click', () => {
            if (isRunning) {
                this.addLap();
            }
        });

        resetBtn.addEventListener('click', () => {
            this.resetStopwatch();
        });

        this.startStopwatch = () => {
            isRunning = true;
            startTime = Date.now() - elapsedTime;
            startBtn.textContent = 'Pause';
            lapBtn.disabled = false;
            resetBtn.disabled = false;

            stopwatchInterval = setInterval(() => {
                elapsedTime = Date.now() - startTime;
                this.updateStopwatchDisplay();
            }, 10);
        };

        this.pauseStopwatch = () => {
            isRunning = false;
            clearInterval(stopwatchInterval);
            startBtn.textContent = 'Start';
            lapBtn.disabled = true;
        };

        this.resetStopwatch = () => {
            this.pauseStopwatch();
            elapsedTime = 0;
            lapCount = 0;
            this.updateStopwatchDisplay();
            lapTimes.innerHTML = '';
            resetBtn.disabled = true;
        };

        this.updateStopwatchDisplay = () => {
            const totalMs = elapsedTime;
            const hours = Math.floor(totalMs / 3600000);
            const minutes = Math.floor((totalMs % 3600000) / 60000);
            const seconds = Math.floor((totalMs % 60000) / 1000);
            const milliseconds = Math.floor((totalMs % 1000) / 10);
            
            stopwatchDisplay.textContent = 
                `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
        };

        this.addLap = () => {
            lapCount++;
            const lapTime = elapsedTime;
            const lapElement = document.createElement('div');
            lapElement.className = 'lap-time';
            
            const hours = Math.floor(lapTime / 3600000);
            const minutes = Math.floor((lapTime % 3600000) / 60000);
            const seconds = Math.floor((lapTime % 60000) / 1000);
            const milliseconds = Math.floor((lapTime % 1000) / 10);
            
            const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
            
            lapElement.innerHTML = `
                <span>Lap ${lapCount}</span>
                <span>${timeString}</span>
            `;
            
            lapTimes.insertBefore(lapElement, lapTimes.firstChild);
        };
    }

    // Epoch Converter
    setupEpochConverter() {
        const epochInput = document.getElementById('epochInput');
        const convertBtn = document.getElementById('convertEpoch');
        const epochOutput = document.getElementById('epochOutput');

        convertBtn.addEventListener('click', () => {
            this.convertEpoch();
        });

        epochInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.convertEpoch();
            }
        });

        // Auto-convert current time
        epochInput.addEventListener('input', () => {
            if (epochInput.value && !isNaN(epochInput.value)) {
                this.convertEpoch();
            }
        });

        this.convertEpoch = () => {
            const timestamp = parseInt(epochInput.value);
            
            if (isNaN(timestamp)) {
                epochOutput.textContent = 'Invalid timestamp';
                return;
            }

            // Handle both seconds and milliseconds
            const date = new Date(timestamp < 10000000000 ? timestamp * 1000 : timestamp);
            
            if (isNaN(date.getTime())) {
                epochOutput.textContent = 'Invalid timestamp';
                return;
            }

            const options = {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                timeZoneName: 'short'
            };

            epochOutput.textContent = date.toLocaleString('en-US', options);
        };

        this.updateCurrentEpoch = () => {
            const currentEpoch = document.getElementById('currentEpoch');
            if (currentEpoch) {
                setInterval(() => {
                    currentEpoch.textContent = Math.floor(Date.now() / 1000);
                }, 1000);
            }
        };
    }

    // Timezone Converter
    setupTimezone() {
        const timezoneSelect = document.getElementById('timezoneSelect');
        const addTimezoneBtn = document.getElementById('addTimezone');
        const timezoneGrid = document.getElementById('timezoneGrid');

        // Populate timezone select
        const timezones = [
            // Americas
            { value: 'America/New_York', label: 'New York (EST/EDT)' },
            { value: 'America/Los_Angeles', label: 'Los Angeles (PST/PDT)' },
            { value: 'America/Chicago', label: 'Chicago (CST/CDT)' },
            { value: 'America/Denver', label: 'Denver (MST/MDT)' },
            { value: 'America/Phoenix', label: 'Phoenix (MST)' },
            { value: 'America/Anchorage', label: 'Anchorage (AKST/AKDT)' },
            { value: 'Pacific/Honolulu', label: 'Honolulu (HST)' },
            { value: 'America/Toronto', label: 'Toronto (EST/EDT)' },
            { value: 'America/Vancouver', label: 'Vancouver (PST/PDT)' },
            { value: 'America/Mexico_City', label: 'Mexico City (CST/CDT)' },
            { value: 'America/Sao_Paulo', label: 'São Paulo (BRT)' },
            { value: 'America/Buenos_Aires', label: 'Buenos Aires (ART)' },
            { value: 'America/Santiago', label: 'Santiago (CLT)' },
            { value: 'America/Lima', label: 'Lima (PET)' },
            { value: 'America/Bogota', label: 'Bogotá (COT)' },
            { value: 'America/Caracas', label: 'Caracas (VET)' },
            
            // Europe
            { value: 'Europe/London', label: 'London (GMT/BST)' },
            { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
            { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)' },
            { value: 'Europe/Rome', label: 'Rome (CET/CEST)' },
            { value: 'Europe/Madrid', label: 'Madrid (CET/CEST)' },
            { value: 'Europe/Amsterdam', label: 'Amsterdam (CET/CEST)' },
            { value: 'Europe/Brussels', label: 'Brussels (CET/CEST)' },
            { value: 'Europe/Zurich', label: 'Zurich (CET/CEST)' },
            { value: 'Europe/Vienna', label: 'Vienna (CET/CEST)' },
            { value: 'Europe/Stockholm', label: 'Stockholm (CET/CEST)' },
            { value: 'Europe/Oslo', label: 'Oslo (CET/CEST)' },
            { value: 'Europe/Copenhagen', label: 'Copenhagen (CET/CEST)' },
            { value: 'Europe/Helsinki', label: 'Helsinki (EET/EEST)' },
            { value: 'Europe/Warsaw', label: 'Warsaw (CET/CEST)' },
            { value: 'Europe/Prague', label: 'Prague (CET/CEST)' },
            { value: 'Europe/Budapest', label: 'Budapest (CET/CEST)' },
            { value: 'Europe/Bucharest', label: 'Bucharest (EET/EEST)' },
            { value: 'Europe/Sofia', label: 'Sofia (EET/EEST)' },
            { value: 'Europe/Athens', label: 'Athens (EET/EEST)' },
            { value: 'Europe/Lisbon', label: 'Lisbon (WET/WEST)' },
            { value: 'Europe/Dublin', label: 'Dublin (GMT/IST)' },
            { value: 'Europe/Moscow', label: 'Moscow (MSK)' },
            { value: 'Europe/Istanbul', label: 'Istanbul (TRT)' },
            
            // Asia
            { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
            { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
            { value: 'Asia/Hong_Kong', label: 'Hong Kong (HKT)' },
            { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
            { value: 'Asia/Seoul', label: 'Seoul (KST)' },
            { value: 'Asia/Taipei', label: 'Taipei (CST)' },
            { value: 'Asia/Bangkok', label: 'Bangkok (ICT)' },
            { value: 'Asia/Jakarta', label: 'Jakarta (WIB)' },
            { value: 'Asia/Manila', label: 'Manila (PHT)' },
            { value: 'Asia/Ho_Chi_Minh', label: 'Ho Chi Minh City (ICT)' },
            { value: 'Asia/Kuala_Lumpur', label: 'Kuala Lumpur (MYT)' },
            { value: 'Asia/Kolkata', label: 'Mumbai (IST)' },
            { value: 'Asia/Karachi', label: 'Karachi (PKT)' },
            { value: 'Asia/Dhaka', label: 'Dhaka (BST)' },
            { value: 'Asia/Dubai', label: 'Dubai (GST)' },
            { value: 'Asia/Riyadh', label: 'Riyadh (AST)' },
            { value: 'Asia/Tehran', label: 'Tehran (IRST)' },
            { value: 'Asia/Jerusalem', label: 'Jerusalem (IST/IDT)' },
            { value: 'Asia/Baghdad', label: 'Baghdad (AST)' },
            { value: 'Asia/Kuwait', label: 'Kuwait (AST)' },
            { value: 'Asia/Qatar', label: 'Doha (AST)' },
            { value: 'Asia/Bahrain', label: 'Manama (AST)' },
            { value: 'Asia/Muscat', label: 'Muscat (GST)' },
            { value: 'Asia/Yerevan', label: 'Yerevan (AMT)' },
            { value: 'Asia/Baku', label: 'Baku (AZT)' },
            { value: 'Asia/Tbilisi', label: 'Tbilisi (GET)' },
            { value: 'Asia/Almaty', label: 'Almaty (ALMT)' },
            { value: 'Asia/Tashkent', label: 'Tashkent (UZT)' },
            { value: 'Asia/Kathmandu', label: 'Kathmandu (NPT)' },
            { value: 'Asia/Colombo', label: 'Colombo (SLST)' },
            { value: 'Asia/Yangon', label: 'Yangon (MMT)' },
            { value: 'Asia/Phnom_Penh', label: 'Phnom Penh (ICT)' },
            { value: 'Asia/Vientiane', label: 'Vientiane (ICT)' },
            { value: 'Asia/Ulaanbaatar', label: 'Ulaanbaatar (ULAT)' },
            { value: 'Asia/Vladivostok', label: 'Vladivostok (VLAT)' },
            { value: 'Asia/Yakutsk', label: 'Yakutsk (YAKT)' },
            { value: 'Asia/Novosibirsk', label: 'Novosibirsk (NOVT)' },
            { value: 'Asia/Yekaterinburg', label: 'Yekaterinburg (YEKT)' },
            { value: 'Asia/Omsk', label: 'Omsk (OMST)' },
            { value: 'Asia/Krasnoyarsk', label: 'Krasnoyarsk (KRAT)' },
            { value: 'Asia/Irkutsk', label: 'Irkutsk (IRKT)' },
            { value: 'Asia/Chita', label: 'Chita (YAKT)' },
            { value: 'Asia/Magadan', label: 'Magadan (MAGT)' },
            { value: 'Asia/Kamchatka', label: 'Petropavlovsk-Kamchatsky (PETT)' },
            { value: 'Asia/Anadyr', label: 'Anadyr (ANAT)' },
            
            // Africa
            { value: 'Africa/Cairo', label: 'Cairo (EET)' },
            { value: 'Africa/Johannesburg', label: 'Johannesburg (SAST)' },
            { value: 'Africa/Lagos', label: 'Lagos (WAT)' },
            { value: 'Africa/Casablanca', label: 'Casablanca (WET)' },
            { value: 'Africa/Algiers', label: 'Algiers (CET)' },
            { value: 'Africa/Tunis', label: 'Tunis (CET)' },
            { value: 'Africa/Tripoli', label: 'Tripoli (EET)' },
            { value: 'Africa/Khartoum', label: 'Khartoum (CAT)' },
            { value: 'Africa/Addis_Ababa', label: 'Addis Ababa (EAT)' },
            { value: 'Africa/Nairobi', label: 'Nairobi (EAT)' },
            { value: 'Africa/Dar_es_Salaam', label: 'Dar es Salaam (EAT)' },
            { value: 'Africa/Kampala', label: 'Kampala (EAT)' },
            { value: 'Africa/Kigali', label: 'Kigali (CAT)' },
            { value: 'Africa/Bujumbura', label: 'Bujumbura (CAT)' },
            { value: 'Africa/Gaborone', label: 'Gaborone (CAT)' },
            { value: 'Africa/Harare', label: 'Harare (CAT)' },
            { value: 'Africa/Lusaka', label: 'Lusaka (CAT)' },
            { value: 'Africa/Maputo', label: 'Maputo (CAT)' },
            { value: 'Africa/Windhoek', label: 'Windhoek (WAT)' },
            { value: 'Africa/Luanda', label: 'Luanda (WAT)' },
            { value: 'Africa/Kinshasa', label: 'Kinshasa (WAT)' },
            { value: 'Africa/Brazzaville', label: 'Brazzaville (WAT)' },
            { value: 'Africa/Libreville', label: 'Libreville (WAT)' },
            { value: 'Africa/Douala', label: 'Douala (WAT)' },
            { value: 'Africa/Yaounde', label: 'Yaoundé (WAT)' },
            { value: 'Africa/Malabo', label: 'Malabo (WAT)' },
            { value: 'Africa/Bangui', label: 'Bangui (WAT)' },
            { value: 'Africa/Ndjamena', label: 'N\'Djamena (WAT)' },
            { value: 'Africa/Porto-Novo', label: 'Porto-Novo (WAT)' },
            { value: 'Africa/Lome', label: 'Lomé (GMT)' },
            { value: 'Africa/Accra', label: 'Accra (GMT)' },
            { value: 'Africa/Abidjan', label: 'Abidjan (GMT)' },
            { value: 'Africa/Bamako', label: 'Bamako (GMT)' },
            { value: 'Africa/Ouagadougou', label: 'Ouagadougou (GMT)' },
            { value: 'Africa/Niamey', label: 'Niamey (WAT)' },
            { value: 'Africa/Dakar', label: 'Dakar (GMT)' },
            { value: 'Africa/Banjul', label: 'Banjul (GMT)' },
            { value: 'Africa/Conakry', label: 'Conakry (GMT)' },
            { value: 'Africa/Freetown', label: 'Freetown (GMT)' },
            { value: 'Africa/Monrovia', label: 'Monrovia (GMT)' },
            { value: 'Africa/Bissau', label: 'Bissau (GMT)' },
            { value: 'Africa/Praia', label: 'Praia (CVT)' },
            { value: 'Africa/Sao_Tome', label: 'São Tomé (GMT)' },
            { value: 'Africa/Addis_Ababa', label: 'Addis Ababa (EAT)' },
            { value: 'Africa/Asmara', label: 'Asmara (EAT)' },
            { value: 'Africa/Djibouti', label: 'Djibouti (EAT)' },
            { value: 'Africa/Mogadishu', label: 'Mogadishu (EAT)' },
            { value: 'Africa/Antananarivo', label: 'Antananarivo (EAT)' },
            { value: 'Africa/Mauritius', label: 'Port Louis (MUT)' },
            { value: 'Africa/Seychelles', label: 'Victoria (SCT)' },
            { value: 'Africa/Comoro', label: 'Moroni (EAT)' },
            { value: 'Africa/Mayotte', label: 'Mamoudzou (EAT)' },
            { value: 'Africa/Reunion', label: 'Saint-Denis (RET)' },
            
            // Australia & Pacific
            { value: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)' },
            { value: 'Australia/Melbourne', label: 'Melbourne (AEST/AEDT)' },
            { value: 'Australia/Brisbane', label: 'Brisbane (AEST)' },
            { value: 'Australia/Perth', label: 'Perth (AWST)' },
            { value: 'Australia/Adelaide', label: 'Adelaide (ACST/ACDT)' },
            { value: 'Australia/Darwin', label: 'Darwin (ACST)' },
            { value: 'Australia/Hobart', label: 'Hobart (AEST/AEDT)' },
            { value: 'Pacific/Auckland', label: 'Auckland (NZST/NZDT)' },
            { value: 'Pacific/Fiji', label: 'Suva (FJT)' },
            { value: 'Pacific/Guam', label: 'Guam (ChST)' },
            { value: 'Pacific/Honolulu', label: 'Honolulu (HST)' },
            { value: 'Pacific/Pago_Pago', label: 'Pago Pago (SST)' },
            { value: 'Pacific/Tahiti', label: 'Tahiti (TAHT)' },
            { value: 'Pacific/Marquesas', label: 'Marquesas (MART)' },
            { value: 'Pacific/Gambier', label: 'Gambier (GAMT)' },
            { value: 'Pacific/Pitcairn', label: 'Pitcairn (PST)' },
            { value: 'Pacific/Easter', label: 'Easter Island (EAST)' },
            { value: 'Pacific/Galapagos', label: 'Galapagos (GALT)' },
            { value: 'Pacific/Norfolk', label: 'Norfolk Island (NFT)' },
            { value: 'Pacific/Chatham', label: 'Chatham Islands (CHAST)' },
            { value: 'Pacific/Tongatapu', label: 'Nuku\'alofa (TOT)' },
            { value: 'Pacific/Apia', label: 'Apia (WST)' },
            { value: 'Pacific/Kiritimati', label: 'Kiritimati (LINT)' },
            { value: 'Pacific/Tarawa', label: 'Tarawa (GILT)' },
            { value: 'Pacific/Funafuti', label: 'Funafuti (TVT)' },
            { value: 'Pacific/Wallis', label: 'Wallis (WFT)' },
            { value: 'Pacific/Noumea', label: 'Nouméa (NCT)' },
            { value: 'Pacific/Port_Moresby', label: 'Port Moresby (PGT)' },
            { value: 'Pacific/Guadalcanal', label: 'Honiara (SBT)' },
            { value: 'Pacific/Efate', label: 'Port Vila (VUT)' },
            { value: 'Pacific/Norfolk', label: 'Kingston (NFT)' },
            { value: 'Pacific/Rarotonga', label: 'Rarotonga (CKT)' },
            { value: 'Pacific/Palau', label: 'Palau (PWT)' },
            { value: 'Pacific/Chuuk', label: 'Chuuk (CHUT)' },
            { value: 'Pacific/Pohnpei', label: 'Pohnpei (PONT)' },
            { value: 'Pacific/Kosrae', label: 'Kosrae (KOST)' },
            { value: 'Pacific/Majuro', label: 'Majuro (MHT)' },
            { value: 'Pacific/Kwajalein', label: 'Kwajalein (MHT)' },
            { value: 'Pacific/Nauru', label: 'Nauru (NRT)' },
            { value: 'Pacific/Wake', label: 'Wake Island (WAKT)' },
            { value: 'Pacific/Midway', label: 'Midway (SST)' },
            { value: 'Pacific/Johnston', label: 'Johnston Atoll (HST)' },
            { value: 'Pacific/Baker_Island', label: 'Baker Island (HST)' },
            { value: 'Pacific/Howland', label: 'Howland Island (HST)' },
            { value: 'Pacific/Jarvis', label: 'Jarvis Island (HST)' },
            { value: 'Pacific/Kingman_Reef', label: 'Kingman Reef (HST)' },
            { value: 'Pacific/Palmyra', label: 'Palmyra Atoll (HST)' }
        ];

        timezones.forEach(tz => {
            const option = document.createElement('option');
            option.value = tz.value;
            option.textContent = tz.label;
            timezoneSelect.appendChild(option);
        });

        // Add default timezones
        this.addTimezoneCard('America/New_York', 'New York');
        this.addTimezoneCard('Europe/London', 'London');
        this.addTimezoneCard('Asia/Tokyo', 'Tokyo');

        // Auto-add timezone on selection
        timezoneSelect.addEventListener('change', () => {
            const selectedTimezone = timezoneSelect.value;
            if (selectedTimezone) {
                const label = timezoneSelect.options[timezoneSelect.selectedIndex].text;
                this.addTimezoneCard(selectedTimezone, label);
                timezoneSelect.value = '';
            }
        });



        // Update all timezone cards every second
        setInterval(() => {
            this.updateAllTimezones();
        }, 1000);
    }

    addTimezoneCard(timezone, label) {
        const timezoneGrid = document.getElementById('timezoneGrid');
        const card = document.createElement('div');
        card.className = 'timezone-card';
        card.dataset.timezone = timezone;
        
        card.innerHTML = `
            <h3>${label}</h3>
            <div class="time">--:--:--</div>
            <div class="date">--</div>
            <button class="remove-timezone" onclick="this.parentElement.remove()">×</button>
        `;
        
        timezoneGrid.appendChild(card);
        this.updateTimezoneCard(card);
    }

    updateTimezoneCard(card) {
        const timezone = card.dataset.timezone;
        const now = new Date();
        
        try {
            const timeString = now.toLocaleTimeString('en-US', {
                timeZone: timezone,
                hour12: false
            });
            
            const dateString = now.toLocaleDateString('en-US', {
                timeZone: timezone,
                weekday: 'short',
                month: 'short',
                day: 'numeric'
            });
            
            card.querySelector('.time').textContent = timeString;
            card.querySelector('.date').textContent = dateString;
        } catch (error) {
            console.error('Error updating timezone:', error);
        }
    }

    updateAllTimezones() {
        const cards = document.querySelectorAll('.timezone-card');
        cards.forEach(card => this.updateTimezoneCard(card));
    }

    // Holiday Calendar
    setupHolidays() {
        const countrySelect = document.getElementById('countrySelect');
        const loadHolidaysBtn = document.getElementById('loadHolidays');
        const holidaysList = document.getElementById('holidaysList');

        // Auto-load holidays on country selection
        countrySelect.addEventListener('change', () => {
            const country = countrySelect.value;
            if (country) {
                this.loadHolidays(country);
            }
        });



        // Load default holidays for US
        this.loadHolidays('US');
    }

    async loadHolidays(country) {
        const holidaysList = document.getElementById('holidaysList');
        holidaysList.innerHTML = '<p>Loading holidays...</p>';

        try {
            // Using a free holidays API
            const year = new Date().getFullYear();
            const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);
            
            if (!response.ok) {
                throw new Error('Failed to fetch holidays');
            }
            
            const holidays = await response.json();
            this.displayHolidays(holidays);
            
        } catch (error) {
            console.error('Error loading holidays:', error);
            holidaysList.innerHTML = `
                <p>Unable to load holidays. Here are some common holidays for ${country}:</p>
                ${this.getFallbackHolidays(country)}
            `;
        }
    }

    displayHolidays(holidays) {
        const holidaysList = document.getElementById('holidaysList');
        
        if (holidays.length === 0) {
            holidaysList.innerHTML = '<p>No holidays found for this country.</p>';
            return;
        }

        const holidaysHTML = holidays.map(holiday => {
            const date = new Date(holiday.date);
            const formattedDate = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            
            return `
                <div class="holiday-item">
                    <span class="holiday-name">${holiday.name}</span>
                    <span class="holiday-date">${formattedDate}</span>
                </div>
            `;
        }).join('');

        holidaysList.innerHTML = holidaysHTML;
    }

    getFallbackHolidays(country) {
        const commonHolidays = {
            'US': [
                { name: 'New Year\'s Day', date: '2024-01-01' },
                { name: 'Martin Luther King Jr. Day', date: '2024-01-15' },
                { name: 'Presidents\' Day', date: '2024-02-19' },
                { name: 'Memorial Day', date: '2024-05-27' },
                { name: 'Independence Day', date: '2024-07-04' },
                { name: 'Labor Day', date: '2024-09-02' },
                { name: 'Columbus Day', date: '2024-10-14' },
                { name: 'Veterans Day', date: '2024-11-11' },
                { name: 'Thanksgiving Day', date: '2024-11-28' },
                { name: 'Christmas Day', date: '2024-12-25' }
            ],
            'GB': [
                { name: 'New Year\'s Day', date: '2024-01-01' },
                { name: 'Good Friday', date: '2024-03-29' },
                { name: 'Easter Monday', date: '2024-04-01' },
                { name: 'Early May Bank Holiday', date: '2024-05-06' },
                { name: 'Spring Bank Holiday', date: '2024-05-27' },
                { name: 'Summer Bank Holiday', date: '2024-08-26' },
                { name: 'Boxing Day', date: '2024-12-26' }
            ]
        };

        const holidays = commonHolidays[country] || commonHolidays['US'];
        return holidays.map(holiday => {
            const date = new Date(holiday.date);
            const formattedDate = date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            
            return `
                <div class="holiday-item">
                    <span class="holiday-name">${holiday.name}</span>
                    <span class="holiday-date">${formattedDate}</span>
                </div>
            `;
        }).join('');
    }

    // Navigation
    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const heroLinks = document.querySelectorAll('.hero-section a[href^="#"]');
        const allInternalLinks = [...navLinks, ...heroLinks];

        allInternalLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                this.navigateToSection(targetId);
            });
        });

        // Update active nav link on scroll
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                this.updateActiveNavLink();
            }, 100);
        });

        // Handle browser back/forward buttons
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.substring(1);
            if (hash) {
                this.navigateToSection(hash, false);
            }
        });
    }

    // Navigate to a specific section
    navigateToSection(sectionId, updateHash = true) {
        const targetSection = document.getElementById(sectionId);

        if (targetSection) {
            // Update URL hash
            if (updateHash) {
                history.pushState(null, null, `#${sectionId}`);
            }

            // Smooth scroll to section
            targetSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            // Update active nav link immediately
            setTimeout(() => {
                this.updateActiveNavLink();
            }, 100);

            // Update page title
            this.updatePageTitle(sectionId);
        }
    }

    // Update active navigation link
    updateActiveNavLink() {
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('.tool-section');
        const scrollPos = window.scrollY + 150;

        let currentSection = null;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                currentSection = sectionId;
            }
        });

        if (currentSection) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentSection}`) {
                    link.classList.add('active');
                }
            });

            // Update URL hash without scrolling
            if (window.location.hash !== `#${currentSection}`) {
                history.replaceState(null, null, `#${currentSection}`);
            }
        }
    }

    // Update page title based on section
    updatePageTitle(sectionId) {
        const titles = {
            'pomodoro': 'Pomodoro Timer - TimeTools',
            'countdown': 'Countdown Timer - TimeTools',
            'timer': 'Online Timer - TimeTools',
            'stopwatch': 'Stopwatch - TimeTools',
            'epoch': 'Unix Epoch Converter - TimeTools',
            'timezone': 'World Clock - TimeTools',
            'holidays': 'Holiday Calendar - TimeTools'
        };

        if (titles[sectionId]) {
            document.title = titles[sectionId];
        }
    }

    // Handle direct navigation (landing on a specific tool)
    handleDirectNavigation() {
        // Check if there's a hash in the URL
        const hash = window.location.hash.substring(1);

        if (hash) {
            // Small delay to ensure DOM is fully loaded
            setTimeout(() => {
                const targetSection = document.getElementById(hash);

                if (targetSection) {
                    // Scroll to the section without smooth animation on initial load
                    targetSection.scrollIntoView({
                        behavior: 'auto',
                        block: 'start'
                    });

                    // Update active nav link
                    this.updateActiveNavLink();

                    // Update page title
                    this.updatePageTitle(hash);

                    console.log(`Direct navigation to: ${hash}`);
                }
            }, 100);
        } else {
            // No hash, set default title
            document.title = 'Free Online Timer, Stopwatch & Pomodoro Timer - TimeTools 2025';
        }
    }

    // Fullscreen Functionality
    setupFullscreen() {
        const fullscreenButtons = document.querySelectorAll('.fullscreen-btn');
        
        fullscreenButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetId = button.getAttribute('data-target');
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    this.toggleFullscreen(targetSection, button);
                }
            });
        });

        // Handle ESC key to exit fullscreen
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.exitFullscreen();
            }
        });
    }

    toggleFullscreen(section, button) {
        const isFullscreen = section.classList.contains('fullscreen');
        
        if (isFullscreen) {
            this.exitFullscreen();
        } else {
            this.enterFullscreen(section, button);
        }
    }

    enterFullscreen(section, button) {
        // Add fullscreen class to section
        section.classList.add('fullscreen');
        
        // Add fullscreen-active class to body
        document.body.classList.add('fullscreen-active');
        
        // Update button icon to exit fullscreen
        const icon = button.querySelector('.fullscreen-icon');
        icon.textContent = '✕';
        button.title = 'Exit Fullscreen';
        
        // Store reference to current fullscreen section
        this.currentFullscreenSection = section;
        this.currentFullscreenButton = button;
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    exitFullscreen() {
        if (this.currentFullscreenSection) {
            // Remove fullscreen class
            this.currentFullscreenSection.classList.remove('fullscreen');
            
            // Remove fullscreen-active class from body
            document.body.classList.remove('fullscreen-active');
            
            // Restore button icon
            if (this.currentFullscreenButton) {
                const icon = this.currentFullscreenButton.querySelector('.fullscreen-icon');
                icon.textContent = '⛶';
                this.currentFullscreenButton.title = 'Toggle Fullscreen';
            }
            
            // Restore body scroll
            document.body.style.overflow = '';
            
            // Clear references
            this.currentFullscreenSection = null;
            this.currentFullscreenButton = null;
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TimeTools();
});

// Add some additional CSS for timezone removal
const style = document.createElement('style');
style.textContent = `
    .remove-timezone {
        position: absolute;
        top: 0.5rem;
        right: 0.5rem;
        background: var(--accent-danger);
        color: white;
        border: none;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        cursor: pointer;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }
    .remove-timezone:hover {
        background: #dc2626;
        transform: scale(1.1);
    }
    .timezone-card {
        position: relative;
    }
`;
document.head.appendChild(style);
