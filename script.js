// ===== DOM ELEMENTS =====
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
const codeTabs = document.querySelectorAll('.code-tab');
const codePanels = document.querySelectorAll('.code-panel');
const particlesContainer = document.getElementById('particles');

// Demo elements
const compileBtn = document.getElementById('compileBtn');
const stepBtn = document.getElementById('stepBtn');
const runBtn = document.getElementById('runBtn');
const resetBtn = document.getElementById('resetBtn');
const consoleOutput = document.getElementById('consoleOutput');
const demoCode = document.getElementById('demoCode');

// ===== PARTICLES ANIMATION =====
function createParticles() {
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 15 + 's';
        particle.style.animationDuration = (15 + Math.random() * 10) + 's';
        particlesContainer.appendChild(particle);
    }
}

createParticles();

// ===== NAVBAR SCROLL EFFECT =====
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    // Update active nav link
    updateActiveNavLink();
});

// ===== MOBILE NAV TOGGLE =====
navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// ===== SMOOTH SCROLL FOR NAV LINKS =====
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Close mobile menu
        navLinks.classList.remove('active');
    });
});

// ===== UPDATE ACTIVE NAV LINK =====
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section');
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        
        if (scrollPos >= top && scrollPos < top + height) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${id}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ===== CODE TABS =====
codeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;
        
        // Update active tab
        codeTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Update active panel
        codePanels.forEach(panel => {
            panel.classList.remove('active');
            if (panel.id === `${targetTab}-panel`) {
                panel.classList.add('active');
            }
        });
    });
});

// ===== COPY CODE BUTTONS =====
document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const codeBlock = btn.closest('.code-block').querySelector('code');
        navigator.clipboard.writeText(codeBlock.textContent);
        
        // Visual feedback
        const originalIcon = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i>';
        btn.style.color = 'var(--success)';
        
        setTimeout(() => {
            btn.innerHTML = originalIcon;
            btn.style.color = '';
        }, 2000);
    });
});

// ===== COUNTER ANIMATION =====
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.dataset.count);
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    });
}

// ===== INTERSECTION OBSERVER FOR ANIMATIONS =====
const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Trigger counter animation when hero section is visible
            if (entry.target.id === 'hero') {
                animateCounters();
            }
        }
    });
}, observerOptions);

document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

// ===== DEMO SIMULATOR =====
const demoProgram = [
    { inst: 'LDA', mode: '#', value: '05', opcode: '86 05' },
    { inst: 'LDB', mode: '#', value: '03', opcode: 'C6 03' },
    { inst: 'ADDA', mode: '#', value: '02', opcode: '8B 02' },
    { inst: 'ADDB', mode: '#', value: '01', opcode: 'CB 01' },
    { inst: 'SUBA', mode: '#', value: '01', opcode: '80 01' }
];

let demoState = {
    compiled: false,
    currentStep: 0,
    registers: { A: 0, B: 0, PC: 0xFC00 },
    flags: { N: 0, Z: 1, V: 0, C: 0 },
    rom: ['FF', 'FF', 'FF', 'FF', 'FF', 'FF', 'FF', 'FF']
};

function resetDemo() {
    demoState = {
        compiled: false,
        currentStep: 0,
        registers: { A: 0, B: 0, PC: 0xFC00 },
        flags: { N: 0, Z: 1, V: 0, C: 0 },
        rom: ['FF', 'FF', 'FF', 'FF', 'FF', 'FF', 'FF', 'FF']
    };
    
    updateDemoUI();
    
    // Reset code highlighting
    document.querySelectorAll('.code-line').forEach(line => {
        line.classList.remove('active');
    });
    
    // Update buttons
    compileBtn.disabled = false;
    stepBtn.disabled = true;
    runBtn.disabled = true;
    
    // Clear console
    consoleOutput.innerHTML = '<p class="output-line info">Prêt. Cliquez sur Compiler pour commencer.</p>';
}

function compileDemo() {
    demoState.compiled = true;
    
    // Populate ROM
    let romIndex = 0;
    demoProgram.forEach(inst => {
        const bytes = inst.opcode.split(' ');
        bytes.forEach(byte => {
            if (romIndex < demoState.rom.length) {
                demoState.rom[romIndex++] = byte;
            }
        });
    });
    
    updateROMDisplay();
    
    // Enable step and run buttons
    stepBtn.disabled = false;
    runBtn.disabled = false;
    compileBtn.disabled = true;
    
    // Console output
    addConsoleOutput('Compilation réussie!', 'success');
    addConsoleOutput(`ROM: ${demoState.rom.join(' ')}`, 'info');
    
    // Highlight first line
    highlightLine(0);
}

function executeStep() {
    if (demoState.currentStep >= demoProgram.length) {
        addConsoleOutput('Programme terminé.', 'success');
        stepBtn.disabled = true;
        runBtn.disabled = true;
        return;
    }
    
    const instruction = demoProgram[demoState.currentStep];
    const value = parseInt(instruction.value, 16);
    
    // Execute instruction
    switch (instruction.inst) {
        case 'LDA':
            demoState.registers.A = value;
            addConsoleOutput(`LDA #$${instruction.value} → A = ${toHex(value)}`, 'exec');
            break;
        case 'LDB':
            demoState.registers.B = value;
            addConsoleOutput(`LDB #$${instruction.value} → B = ${toHex(value)}`, 'exec');
            break;
        case 'ADDA':
            demoState.registers.A = (demoState.registers.A + value) & 0xFF;
            addConsoleOutput(`ADDA #$${instruction.value} → A = ${toHex(demoState.registers.A)}`, 'exec');
            break;
        case 'ADDB':
            demoState.registers.B = (demoState.registers.B + value) & 0xFF;
            addConsoleOutput(`ADDB #$${instruction.value} → B = ${toHex(demoState.registers.B)}`, 'exec');
            break;
        case 'SUBA':
            demoState.registers.A = (demoState.registers.A - value) & 0xFF;
            addConsoleOutput(`SUBA #$${instruction.value} → A = ${toHex(demoState.registers.A)}`, 'exec');
            break;
    }
    
    // Update flags
    updateFlags(demoState.registers.A);
    
    // Update PC
    demoState.registers.PC += 2;
    
    // Update UI
    updateDemoUI();
    
    // Move to next step
    demoState.currentStep++;
    
    // Highlight current line
    if (demoState.currentStep < demoProgram.length) {
        highlightLine(demoState.currentStep);
    } else {
        document.querySelectorAll('.code-line').forEach(line => {
            line.classList.remove('active');
        });
        stepBtn.disabled = true;
        runBtn.disabled = true;
    }
}

function runAll() {
    const runStep = () => {
        if (demoState.currentStep < demoProgram.length) {
            executeStep();
            setTimeout(runStep, 500);
        }
    };
    runStep();
}

function updateFlags(value) {
    demoState.flags.Z = value === 0 ? 1 : 0;
    demoState.flags.N = (value & 0x80) ? 1 : 0;
    // V and C would require more context, keeping simple for demo
}

function updateDemoUI() {
    // Update registers
    document.getElementById('regA').textContent = toHex(demoState.registers.A);
    document.getElementById('regB').textContent = toHex(demoState.registers.B);
    document.getElementById('regPC').textContent = toHex16(demoState.registers.PC);
    
    // Animate register change
    animateChange('regA');
    animateChange('regB');
    
    // Update flags
    document.querySelector('#flagN .flag-value').textContent = demoState.flags.N;
    document.querySelector('#flagZ .flag-value').textContent = demoState.flags.Z;
    document.querySelector('#flagV .flag-value').textContent = demoState.flags.V;
    document.querySelector('#flagC .flag-value').textContent = demoState.flags.C;
    
    // Update flag styling
    document.getElementById('flagN').classList.toggle('active', demoState.flags.N === 1);
    document.getElementById('flagZ').classList.toggle('active', demoState.flags.Z === 1);
}

function updateROMDisplay() {
    const romDisplay = document.getElementById('romDisplay');
    romDisplay.innerHTML = `
        <div class="rom-row">
            <span class="rom-addr">FC00:</span>
            ${demoState.rom.slice(0, 4).map((val, i) => 
                `<span class="rom-val ${val !== 'FF' ? 'highlight' : ''}">${val}</span>`
            ).join('')}
        </div>
        <div class="rom-row">
            <span class="rom-addr">FC04:</span>
            ${demoState.rom.slice(4, 8).map((val, i) => 
                `<span class="rom-val ${val !== 'FF' ? 'highlight' : ''}">${val}</span>`
            ).join('')}
        </div>
    `;
}

function highlightLine(lineNum) {
    document.querySelectorAll('.code-line').forEach((line, index) => {
        line.classList.toggle('active', index === lineNum);
    });
}

function addConsoleOutput(message, type = 'info') {
    const line = document.createElement('p');
    line.className = `output-line ${type}`;
    line.textContent = `> ${message}`;
    consoleOutput.appendChild(line);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function animateChange(elementId) {
    const element = document.getElementById(elementId);
    element.classList.add('changed');
    setTimeout(() => element.classList.remove('changed'), 500);
}

function toHex(value) {
    return value.toString(16).toUpperCase().padStart(2, '0');
}

function toHex16(value) {
    return value.toString(16).toUpperCase().padStart(4, '0');
}

// Event Listeners for Demo
compileBtn.addEventListener('click', compileDemo);
stepBtn.addEventListener('click', executeStep);
runBtn.addEventListener('click', runAll);
resetBtn.addEventListener('click', resetDemo);

// Initialize demo
resetDemo();

// ===== CCR ANIMATION =====
function animateCCR() {
    const ccrBits = document.querySelectorAll('.ccr-bit');
    setInterval(() => {
        const randomBit = ccrBits[Math.floor(Math.random() * ccrBits.length)];
        randomBit.classList.add('active');
        randomBit.querySelector('.bit-value').textContent = '1';
        
        setTimeout(() => {
            randomBit.classList.remove('active');
            randomBit.querySelector('.bit-value').textContent = '0';
        }, 1000);
    }, 2000);
}

animateCCR();

// ===== ARCHITECTURE BOXES HOVER EFFECT =====
document.querySelectorAll('.arch-box').forEach(box => {
    box.addEventListener('mouseenter', () => {
        box.style.transform = 'scale(1.02)';
    });
    
    box.addEventListener('mouseleave', () => {
        box.style.transform = 'scale(1)';
    });
});

// ===== TYPING EFFECT FOR CODE BLOCKS =====
function typeCode(element, code, speed = 30) {
    let index = 0;
    element.textContent = '';
    
    const type = () => {
        if (index < code.length) {
            element.textContent += code.charAt(index);
            index++;
            setTimeout(type, speed);
        }
    };
    
    type();
}

// ===== FEATURE CARDS ANIMATION ON SCROLL =====
const featureCards = document.querySelectorAll('.feature-card');

const featureObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, index * 100);
        }
    });
}, { threshold: 0.1 });

featureCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    featureObserver.observe(card);
});

// ===== REGISTER CARDS ANIMATION =====
const registerCards = document.querySelectorAll('.register-card');

const registerObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, index * 150);
        }
    });
}, { threshold: 0.2 });

registerCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    registerObserver.observe(card);
});

// ===== TEAM CARDS ANIMATION =====
const teamCards = document.querySelectorAll('.team-card');

const teamObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0) scale(1)';
            }, index * 100);
        }
    });
}, { threshold: 0.2 });

teamCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px) scale(0.95)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    teamObserver.observe(card);
});

// ===== MODE CARDS ANIMATION =====
const modeCards = document.querySelectorAll('.mode-card');

const modeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, index * 100);
        }
    });
}, { threshold: 0.2 });

modeCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    modeObserver.observe(card);
});

// ===== SMOOTH REVEAL FOR ARCHITECTURE DIAGRAM =====
const archBoxes = document.querySelectorAll('.arch-box');

const archObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }, index * 80);
        }
    });
}, { threshold: 0.1 });

archBoxes.forEach(box => {
    box.style.opacity = '0';
    box.style.transform = 'translateY(20px)';
    box.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    archObserver.observe(box);
});

// ===== PRISM CODE HIGHLIGHTING =====
if (typeof Prism !== 'undefined') {
    Prism.highlightAll();
}

// ===== KEYBOARD NAVIGATION FOR DEMO =====
document.addEventListener('keydown', (e) => {
    // Only when demo section is visible
    const demoSection = document.getElementById('demo');
    const rect = demoSection.getBoundingClientRect();
    
    if (rect.top < window.innerHeight && rect.bottom > 0) {
        switch(e.key) {
            case 'c':
            case 'C':
                if (!compileBtn.disabled) compileDemo();
                break;
            case 's':
            case 'S':
            case ' ':
                if (!stepBtn.disabled) {
                    e.preventDefault();
                    executeStep();
                }
                break;
            case 'r':
            case 'R':
                if (e.ctrlKey) {
                    e.preventDefault();
                    resetDemo();
                } else if (!runBtn.disabled) {
                    runAll();
                }
                break;
        }
    }
});

// ===== TOOLTIP FOR ARCHITECTURE BOXES =====
document.querySelectorAll('.arch-box[data-tooltip]').forEach(box => {
    box.addEventListener('mouseenter', (e) => {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = box.dataset.tooltip;
        tooltip.style.cssText = `
            position: absolute;
            background: var(--bg-darker);
            color: var(--text-primary);
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 0.85rem;
            white-space: nowrap;
            z-index: 1000;
            pointer-events: none;
            border: 1px solid var(--border-color);
            box-shadow: var(--shadow-md);
        `;
        
        document.body.appendChild(tooltip);
        
        const rect = box.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
        
        box._tooltip = tooltip;
    });
    
    box.addEventListener('mouseleave', () => {
        if (box._tooltip) {
            box._tooltip.remove();
            delete box._tooltip;
        }
    });
});

// ===== CONSOLE LOG WELCOME MESSAGE =====
console.log('%c MOF6809 Simulator ', 'background: linear-gradient(135deg, #6366f1, #0ea5e9); color: white; font-size: 20px; padding: 10px 20px; border-radius: 5px;');
console.log('%c Motorola 6809 Microprocessor Simulator ', 'color: #94a3b8; font-size: 12px;');
console.log('%c Développé par: Mohammed ABDELKHALEK, Mohamed AOULICHAK, Oussama AIT MENDIL, Fouad AYYAD ', 'color: #64748b; font-size: 10px;');
