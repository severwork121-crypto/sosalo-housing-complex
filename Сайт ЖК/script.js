document.addEventListener('DOMContentLoaded', function() {
    const slides = document.querySelectorAll('.slider-image');
    const texts = document.querySelectorAll('.slider-text');
    const progressBars = document.querySelectorAll('.slider-progress-bar');
    const SLIDE_TIME = 3500;
    let current = 0;
    let rafId;

    // Добавляем fill-элементы в прогресс-бары
    progressBars.forEach(bar => {
        if (!bar.querySelector('.slider-progress-bar-fill')) {
            const fill = document.createElement('div');
            fill.className = 'slider-progress-bar-fill';
            bar.appendChild(fill);
        }
    });

    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
        });
        texts.forEach((text, i) => {
            text.classList.toggle('active', i === index);
        });
        progressBars.forEach((bar, i) => {
            bar.querySelector('.slider-progress-bar-fill').style.width = i === index ? '0%' : '0%';
        });
        current = index;
        startProgress();
    }

    function startProgress() {
        let fill = progressBars[current].querySelector('.slider-progress-bar-fill');
        let start = performance.now();

        function animate(now) {
            let elapsed = now - start;
            let percent = Math.min(elapsed / SLIDE_TIME, 1) * 100;
            fill.style.width = percent + '%';
            if (percent < 100) {
                rafId = requestAnimationFrame(animate);
            } else {
                nextSlide();
            }
        }
        cancelAnimationFrame(rafId);
        progressBars.forEach((bar, i) => {
            bar.querySelector('.slider-progress-bar-fill').style.width = i === current ? '0%' : '0%';
        });
        rafId = requestAnimationFrame(animate);
    }

    function nextSlide() {
        showSlide((current + 1) % slides.length);
    }

    // Клик по прогресс-бару
    progressBars.forEach((bar, i) => {
        bar.addEventListener('click', () => {
            showSlide(i);
        });
    });

    // Инициализация
    showSlide(0);

    // Мини-слайдер "О проекте"
    const aboutSlides = document.querySelectorAll('.about-slide');
    const aboutDots = document.querySelectorAll('.about-dot');
    let aboutCurrent = 0;
    let aboutInterval;

    function showAboutSlide(idx) {
        aboutSlides.forEach((slide, i) => {
            slide.classList.toggle('active', i === idx);
        });
        aboutDots.forEach((dot, i) => {
            dot.classList.toggle('active', i === idx);
        });
        aboutCurrent = idx;
    }

    function nextAboutSlide() {
        showAboutSlide((aboutCurrent + 1) % aboutSlides.length);
    }

    aboutDots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            showAboutSlide(i);
            clearInterval(aboutInterval);
            aboutInterval = setInterval(nextAboutSlide, 4000);
        });
    });

    if (aboutSlides.length) {
        showAboutSlide(0);
        aboutInterval = setInterval(nextAboutSlide, 4000);
    }

    // Калькулятор кредитов
    const creditCalculator = {
        // Элементы DOM
        propertyPrice: document.getElementById('property-price'),
        propertyPriceRange: document.getElementById('property-price-range'),
        downPayment: document.getElementById('down-payment'),
        downPaymentRange: document.getElementById('down-payment-range'),
        loanTerm: document.getElementById('loan-term'),
        loanTermRange: document.getElementById('loan-term-range'),
        interestRate: document.getElementById('interest-rate'),
        interestRateRange: document.getElementById('interest-rate-range'),
        
        // Результаты
        monthlyPayment: document.getElementById('monthly-payment'),
        totalLoan: document.getElementById('total-loan'),
        totalInterest: document.getElementById('total-interest'),
        totalCost: document.getElementById('total-cost'),
        
        // Кнопки
        calculateBtn: document.getElementById('calculate-btn'),
        resetBtn: document.getElementById('reset-btn'),
        consultationBtn: document.getElementById('consultation-btn'),
        
        // Canvas для графика
        chartCanvas: document.getElementById('payment-chart'),
        
        init() {
            this.bindEvents();
            this.syncInputs();
            this.calculate();
        },
        
        bindEvents() {
            // Синхронизация input и range
            this.propertyPrice.addEventListener('input', () => this.syncInputToRange('property'));
            this.propertyPriceRange.addEventListener('input', () => this.syncRangeToInput('property'));
            
            this.downPayment.addEventListener('input', () => this.syncInputToRange('down'));
            this.downPaymentRange.addEventListener('input', () => this.syncRangeToInput('down'));
            
            this.loanTerm.addEventListener('input', () => this.syncInputToRange('term'));
            this.loanTermRange.addEventListener('input', () => this.syncRangeToInput('term'));
            
            this.interestRate.addEventListener('input', () => this.syncInputToRange('rate'));
            this.interestRateRange.addEventListener('input', () => this.syncRangeToInput('rate'));
            
            // Кнопки
            this.calculateBtn.addEventListener('click', () => this.calculate());
            this.resetBtn.addEventListener('click', () => this.reset());
            this.consultationBtn.addEventListener('click', () => this.showConsultation());
            
            // Автоматический пересчет при изменении
            [this.propertyPrice, this.downPayment, this.loanTerm, this.interestRate].forEach(input => {
                input.addEventListener('input', () => this.calculate());
            });
        },
        
        syncInputToRange(type) {
            const input = this[`${type}${type === 'property' ? 'Price' : type === 'down' ? 'Payment' : type === 'term' ? 'Term' : 'Rate'}`];
            const range = this[`${type}${type === 'property' ? 'Price' : type === 'down' ? 'Payment' : type === 'term' ? 'Term' : 'Rate'}Range`];
            range.value = input.value;
        },
        
        syncRangeToInput(type) {
            const input = this[`${type}${type === 'property' ? 'Price' : type === 'down' ? 'Payment' : type === 'term' ? 'Term' : 'Rate'}`];
            const range = this[`${type}${type === 'property' ? 'Price' : type === 'down' ? 'Payment' : type === 'term' ? 'Term' : 'Rate'}Range`];
            input.value = range.value;
        },
        
        syncInputs() {
            this.syncInputToRange('property');
            this.syncInputToRange('down');
            this.syncInputToRange('term');
            this.syncInputToRange('rate');
        },
        
        calculate() {
            const propertyPrice = parseFloat(this.propertyPrice.value) || 0;
            const downPayment = parseFloat(this.downPayment.value) || 0;
            const loanTerm = parseFloat(this.loanTerm.value) || 1;
            const interestRate = parseFloat(this.interestRate.value) || 0;
            
            // Проверка на валидность
            if (propertyPrice <= 0 || loanTerm <= 0 || interestRate < 0) {
                this.updateResults(0, 0, 0, 0);
                return;
            }
            
            const loanAmount = Math.max(0, propertyPrice - downPayment);
            
            if (loanAmount <= 0) {
                this.updateResults(0, 0, 0, propertyPrice);
                return;
            }
            
            // Расчет аннуитетного платежа
            const monthlyRate = interestRate / 100 / 12;
            const numberOfPayments = loanTerm * 12;
            
            let monthlyPayment = 0;
            let totalLoan = 0;
            let totalInterest = 0;
            
            if (monthlyRate > 0) {
                monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
                                (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
            } else {
                monthlyPayment = loanAmount / numberOfPayments;
            }
            
            totalLoan = monthlyPayment * numberOfPayments;
            totalInterest = totalLoan - loanAmount;
            const totalCost = propertyPrice + totalInterest;
            
            this.updateResults(monthlyPayment, totalLoan, totalInterest, totalCost);
            this.drawChart(loanAmount, monthlyPayment, numberOfPayments, monthlyRate);
        },
        
        updateResults(monthlyPayment, totalLoan, totalInterest, totalCost) {
            this.monthlyPayment.textContent = this.formatCurrency(monthlyPayment);
            this.totalLoan.textContent = this.formatCurrency(totalLoan);
            this.totalInterest.textContent = this.formatCurrency(totalInterest);
            this.totalCost.textContent = this.formatCurrency(totalCost);
        },
        
        formatCurrency(amount) {
            return new Intl.NumberFormat('ru-RU', {
                style: 'currency',
                currency: 'RUB',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount);
        },
        
        drawChart(loanAmount, monthlyPayment, numberOfPayments, monthlyRate) {
            if (!this.chartCanvas) return;
            
            const ctx = this.chartCanvas.getContext('2d');
            const width = this.chartCanvas.width;
            const height = this.chartCanvas.height;
            
            // Очистка canvas
            ctx.clearRect(0, 0, width, height);
            
            // Данные для графика
            const data = [];
            let remainingBalance = loanAmount;
            
            for (let i = 0; i <= Math.min(numberOfPayments, 60); i += 6) { // Показываем каждые 6 месяцев
                if (i === 0) {
                    data.push({ month: 0, balance: loanAmount, interest: 0, principal: 0 });
                } else {
                    let interestPaid = 0;
                    let principalPaid = 0;
                    let tempBalance = remainingBalance;
                    
                    for (let j = 0; j < 6 && tempBalance > 0; j++) {
                        const interest = tempBalance * monthlyRate;
                        const principal = Math.min(monthlyPayment - interest, tempBalance);
                        interestPaid += interest;
                        principalPaid += principal;
                        tempBalance -= principal;
                    }
                    
                    remainingBalance = tempBalance;
                    data.push({ 
                        month: i, 
                        balance: remainingBalance, 
                        interest: interestPaid, 
                        principal: principalPaid 
                    });
                }
            }
            
            // Настройки графика
            const padding = 40;
            const chartWidth = width - 2 * padding;
            const chartHeight = height - 2 * padding;
            
            // Оси
            ctx.strokeStyle = '#e0e0e0';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padding, padding);
            ctx.lineTo(padding, height - padding);
            ctx.lineTo(width - padding, height - padding);
            ctx.stroke();
            
            // Заголовок
            ctx.fillStyle = '#B87333';
            ctx.font = '14px "Ysabeau SC", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Остаток долга по месяцам', width / 2, 20);
            
            // Масштабирование
            const maxBalance = Math.max(...data.map(d => d.balance));
            const scaleY = chartHeight / maxBalance;
            const scaleX = chartWidth / (data.length - 1);
            
            // График остатка долга
            ctx.strokeStyle = '#B87333';
            ctx.lineWidth = 3;
            ctx.beginPath();
            
            data.forEach((point, index) => {
                const x = padding + index * scaleX;
                const y = height - padding - point.balance * scaleY;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            ctx.stroke();
            
            // Точки на графике
            ctx.fillStyle = '#B87333';
            data.forEach((point, index) => {
                const x = padding + index * scaleX;
                const y = height - padding - point.balance * scaleY;
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                ctx.fill();
            });
            
            // Подписи осей
            ctx.fillStyle = '#666';
            ctx.font = '12px "Jura", sans-serif';
            ctx.textAlign = 'center';
            
            // Y-ось (сумма)
            ctx.save();
            ctx.translate(15, height / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText('Сумма (₽)', 0, 0);
            ctx.restore();
            
            // X-ось (месяцы)
            ctx.fillText('Месяцы', width / 2, height - 10);
            
            // Легенда
            ctx.textAlign = 'left';
            ctx.fillStyle = '#B87333';
            ctx.fillRect(width - 120, 30, 15, 15);
            ctx.fillStyle = '#666';
            ctx.fillText('Остаток долга', width - 100, 42);
        },
        
        reset() {
            this.propertyPrice.value = 5000000;
            this.downPayment.value = 1000000;
            this.loanTerm.value = 20;
            this.interestRate.value = 12;
            
            this.syncInputs();
            this.calculate();
        },
        
        showConsultation() {
            alert('Для получения персональной консультации по ипотеке свяжитесь с нами:\n\n📞 +7 (123) 456-7890\n📧 info@жксосалово.ру\n\nМы поможем подобрать оптимальные условия кредитования!');
        }
    };
    
    // Инициализация калькулятора
    if (document.getElementById('credit-calculator')) {
        creditCalculator.init();
    }

    // Footer функциональность
    const footerManager = {
        init() {
            this.bindFeedbackForm();
            this.bindNewsletterForm();
            this.bindSocialLinks();
        },

        bindFeedbackForm() {
            const form = document.getElementById('feedback-form');
            if (!form) return;

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const formData = new FormData(form);
                const name = form.querySelector('input[type="text"]').value;
                const phone = form.querySelector('input[type="tel"]').value;
                const message = form.querySelector('textarea').value;

                // Валидация
                if (!name.trim() || !phone.trim()) {
                    this.showNotification('Пожалуйста, заполните все обязательные поля', 'error');
                    return;
                }

                // Имитация отправки
                this.showNotification('Спасибо за обращение! Мы свяжемся с вами в ближайшее время.', 'success');
                form.reset();
            });
        },

        bindNewsletterForm() {
            const form = document.getElementById('newsletter-form');
            const successMessage = document.getElementById('newsletter-success');
            
            if (!form) return;

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const email = form.querySelector('input[type="email"]').value;
                
                // Валидация email
                if (!this.isValidEmail(email)) {
                    this.showNotification('Пожалуйста, введите корректный email адрес', 'error');
                    return;
                }

                // Имитация подписки
                this.showNewsletterSuccess();
                form.reset();
            });
        },

        bindSocialLinks() {
            const socialLinks = document.querySelectorAll('.social-link');
            socialLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const platform = link.getAttribute('title');
                    this.showNotification(`Переход на ${platform} будет добавлен позже`, 'info');
                });
            });
        },

        isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        },

        showNewsletterSuccess() {
            const successMessage = document.getElementById('newsletter-success');
            if (successMessage) {
                successMessage.style.display = 'block';
                setTimeout(() => {
                    successMessage.style.display = 'none';
                }, 3000);
            }
        },

        showNotification(message, type = 'info') {
            // Создаем уведомление
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.innerHTML = `
                <div class="notification-content">
                    <span class="notification-icon">${this.getNotificationIcon(type)}</span>
                    <span class="notification-message">${message}</span>
                    <button class="notification-close">&times;</button>
                </div>
            `;

            // Добавляем стили
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${this.getNotificationColor(type)};
                color: white;
                padding: 16px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                z-index: 10000;
                max-width: 400px;
                animation: slideInRight 0.3s ease;
            `;

            // Добавляем в DOM
            document.body.appendChild(notification);

            // Обработчик закрытия
            const closeBtn = notification.querySelector('.notification-close');
            closeBtn.addEventListener('click', () => {
                this.removeNotification(notification);
            });

            // Автоматическое закрытие
            setTimeout(() => {
                this.removeNotification(notification);
            }, 5000);
        },

        getNotificationIcon(type) {
            const icons = {
                success: '✅',
                error: '❌',
                info: 'ℹ️',
                warning: '⚠️'
            };
            return icons[type] || icons.info;
        },

        getNotificationColor(type) {
            const colors = {
                success: '#4CAF50',
                error: '#f44336',
                info: '#2196F3',
                warning: '#ff9800'
            };
            return colors[type] || colors.info;
        },

        removeNotification(notification) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    };

    // Добавляем CSS анимации для уведомлений
    const notificationStyles = document.createElement('style');
    notificationStyles.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        
        .notification-icon {
            font-size: 1.2rem;
        }
        
        .notification-message {
            flex: 1;
            font-family: "Jura", sans-serif;
            font-size: 0.9rem;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: background 0.3s ease;
        }
        
        .notification-close:hover {
            background: rgba(255,255,255,0.2);
        }
    `;
    document.head.appendChild(notificationStyles);

    // Инициализация footer
    footerManager.init();
});