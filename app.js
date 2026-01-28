class SistemasNumericos {
    constructor() {
        this.init();
        this.completedExercises = 0;
        this.correctAnswers = 0;
        initMarqueeEffect(); // Agregar esta línea
    }

    init() {
        this.setupTabs();
        this.generateEquivalenciaTable();
        this.setupEventListeners();
        this.setupQuickConversions();
        this.setupOperations();
        this.setupPractice();
    }

    setupTabs() {
        const tabs = document.querySelectorAll('.tab-btn');
        const sections = document.querySelectorAll('.content-section');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remover clase active de todas las tabs
                tabs.forEach(t => t.classList.replace('bg-blue-700', 'bg-blue-600'));
                tab.classList.replace('bg-blue-600', 'bg-blue-700');

                // Ocultar todas las secciones
                sections.forEach(section => section.classList.add('hidden'));

                // Mostrar sección correspondiente
                const sectionId = tab.id.replace('tab-', '') + '-section';
                document.getElementById(sectionId).classList.remove('hidden');
            });
        });
    }

    generateEquivalenciaTable() {
        const table = document.getElementById('equivalencia-table');
        table.innerHTML = '';

        for (let i = 0; i <= 15; i++) {
            const bin = i.toString(2).padStart(4, '0');
            const hex = i.toString(16).toUpperCase();
            
            const row = document.createElement('tr');
            row.className = i % 2 === 0 ? 'bg-gray-800' : 'bg-gray-900';
            row.innerHTML = `
                <td class="p-3 text-blue-400 font-bold">${i}</td>
                <td class="p-3 monospace text-green-400">${bin}<sub>2</sub></td>
                <td class="p-3 monospace text-red-400">${hex}<sub>16</sub></td>
            `;
            table.appendChild(row);
        }
    }

    setupEventListeners() {
        document.getElementById('convert-btn').addEventListener('click', () => this.convertNumber());
        
        document.getElementById('input-number').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.convertNumber();
        });
    }

    setupQuickConversions() {
        document.querySelectorAll('.quick-convert').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const from = e.target.dataset.from;
                const to = e.target.dataset.to;
                
                document.getElementById('from-base').value = from;
                document.getElementById('to-base').value = to;
                
                // Ejemplo automático según la conversión
                let example = '';
                if (from === '10' && to === '2') example = '42';
                else if (from === '2' && to === '10') example = '101010';
                else if (from === '16' && to === '2') example = '2A';
                
                document.getElementById('input-number').value = example;
                this.convertNumber();
            });
        });
    }

    validarNumero(numero, base) {
        if (numero === '') return { valido: false, error: 'Ingresa un número' };

        const patrones = {
            '2': /^[01]+$/,
            '10': /^\d+$/,
            '16': /^[0-9A-Fa-f]+$/
        };

        if (!patrones[base].test(numero)) {
            return { 
                valido: false, 
                error: `Número inválido para base ${base}`
            };
        }

        return { valido: true, numero: numero.toUpperCase() };
    }

    convertirBase(numero, fromBase, toBase) {
        const pasos = [];
        let resultado;
        const numStr = numero.toString();

        // Convertir primero a decimal para explicación
        if (fromBase !== '10') {
            let decimal = 0;
            pasos.push(`Convertimos ${numStr}<sub>${fromBase}</sub> a decimal:`);
            
            for (let i = 0; i < numStr.length; i++) {
                const digito = this.obtenerValorDecimal(numStr[numStr.length - 1 - i]);
                const potencia = Math.pow(parseInt(fromBase), i);
                const valor = digito * potencia;
                
                pasos.push(`${digito} × ${fromBase}^${i} = ${digito} × ${potencia} = ${valor}`);
                decimal += valor;
            }
            
            pasos.push(`Suma total: ${decimal}<sub>10</sub>`);
            resultado = decimal;
        } else {
            resultado = parseInt(numStr);
        }

        // Convertir de decimal a base destino
        if (toBase !== '10') {
            pasos.push(`<br>Convertimos ${resultado}<sub>10</sub> a base ${toBase}:`);
            
            const residuos = [];
            let temp = resultado;
            
            while (temp > 0) {
                const residuo = temp % parseInt(toBase);
                residuos.unshift(this.obtenerDigitoBase(residuo, toBase));
                pasos.push(`${temp} ÷ ${toBase} = ${Math.floor(temp / toBase)} residuo ${residuo}`);
                temp = Math.floor(temp / toBase);
            }
            
            resultado = residuos.join('');
            pasos.push(`Resultado: ${resultado}<sub>${toBase}</sub>`);
        }

        return { resultado, pasos };
    }

    obtenerValorDecimal(caracter) {
        const char = caracter.toUpperCase();
        if (char >= 'A' && char <= 'F') {
            return char.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
        }
        return parseInt(char);
    }

    obtenerDigitoBase(numero, base) {
        if (base === '16') {
            if (numero < 10) return numero.toString();
            return String.fromCharCode('A'.charCodeAt(0) + (numero - 10));
        }
        return numero.toString();
    }

    convertNumber() {
        const input = document.getElementById('input-number').value;
        const fromBase = document.getElementById('from-base').value;
        const toBase = document.getElementById('to-base').value;

        const validacion = this.validarNumero(input, fromBase);
        if (!validacion.valido) {
            this.mostrarResultado('¡Error!', validacion.error, 'text-red-500');
            return;
        }

        const { resultado, pasos } = this.convertirBase(validacion.numero, fromBase, toBase);
        
        this.mostrarResultado(
            `${validacion.numero}<sub>${fromBase}</sub> = ${resultado}<sub>${toBase}</sub>`,
            resultado,
            'text-green-400'
        );
        
        this.mostrarPasos(pasos);
    }

    mostrarResultado(titulo, resultado, clase) {
        const resultadoDiv = document.getElementById('resultado');
        resultadoDiv.innerHTML = `
            <div class="${clase}">
                <div class="text-sm mb-2">${titulo}</div>
                <div class="text-4xl">${resultado}</div>
            </div>
        `;
    }

    mostrarPasos(pasos) {
        const stepsDiv = document.getElementById('conversion-steps');
        stepsDiv.innerHTML = '';

        pasos.forEach((paso, index) => {
            const stepDiv = document.createElement('div');
            stepDiv.className = 'p-3 bg-gray-800 rounded conversion-step highlight';
            stepDiv.innerHTML = paso;
            stepDiv.style.animationDelay = `${index * 0.1}s`;
            stepsDiv.appendChild(stepDiv);
        });
    }

    // Operaciones Aritméticas
    setupOperations() {
        document.querySelectorAll('.operation-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const operation = e.target.dataset.op;
                this.performOperation(operation);
            });
        });
    }

    performOperation(operation) {
        const num1 = document.getElementById('num1').value;
        const num2 = document.getElementById('num2').value;
        const base = document.getElementById('operation-base').value;

        // Validar números
        const val1 = this.validarNumero(num1, base);
        const val2 = this.validarNumero(num2, base);

        if (!val1.valido || !val2.valido) {
            this.showOperationResult('Error', 'Números inválidos para la base seleccionada', 'text-red-500');
            return;
        }

        // Convertir a decimal para operar
        const decimal1 = this.convertirBase(val1.numero, base, '10').resultado;
        const decimal2 = this.convertirBase(val2.numero, base, '10').resultado;

        let resultado;
        let steps = [];

        switch(operation) {
            case '+':
                resultado = decimal1 + decimal2;
                steps.push(`${decimal1} + ${decimal2} = ${resultado}`);
                break;
            case '-':
                resultado = decimal1 - decimal2;
                steps.push(`${decimal1} - ${decimal2} = ${resultado}`);
                break;
            case '*':
                resultado = decimal1 * decimal2;
                steps.push(`${decimal1} × ${decimal2} = ${resultado}`);
                break;
            case '/':
                if (decimal2 === 0) {
                    this.showOperationResult('Error', 'División por cero no permitida', 'text-red-500');
                    return;
                }
                resultado = Math.floor(decimal1 / decimal2);
                const residuo = decimal1 % decimal2;
                steps.push(`${decimal1} ÷ ${decimal2} = ${resultado} residuo ${residuo}`);
                break;
        }

        // Convertir resultado a base original
        const resultadoBase = this.convertirBase(resultado.toString(), '10', base).resultado;

        this.showOperationResult(
            `${val1.numero}<sub>${base}</sub> ${operation} ${val2.numero}<sub>${base}</sub> = ${resultadoBase}<sub>${base}</sub>`,
            `(En decimal: ${decimal1} ${operation} ${decimal2} = ${resultado})`,
            'text-green-400'
        );
    }

    showOperationResult(titulo, detalle, clase) {
        const resultDiv = document.getElementById('operation-result');
        resultDiv.innerHTML = `
            <div class="${clase}">
                <div class="text-xl">${titulo}</div>
                <div class="text-sm mt-2 text-gray-300">${detalle}</div>
            </div>
        `;
    }

    // Sección de Práctica
    setupPractice() {
        document.getElementById('gen-conversion').addEventListener('click', () => {
            this.generateConversionExercise();
        });

        document.getElementById('gen-operation').addEventListener('click', () => {
            this.generateOperationExercise();
        });

        document.getElementById('check-answer').addEventListener('click', () => {
            this.checkAnswer();
        });
    }

    generateConversionExercise() {
        const bases = ['2', '10', '16'];
        const fromBase = bases[Math.floor(Math.random() * 3)];
        let toBase;
        
        do {
            toBase = bases[Math.floor(Math.random() * 3)];
        } while (toBase === fromBase);

        let number;
        if (fromBase === '2') number = Math.floor(Math.random() * 256).toString(2);
        else if (fromBase === '16') number = Math.floor(Math.random() * 255).toString(16).toUpperCase();
        else number = Math.floor(Math.random() * 255).toString();

        document.getElementById('exercise-text').innerHTML = 
            `Convierte <span class="text-yellow-300">${number}<sub>${fromBase}</sub></span> a base ${toBase}`;
        
        document.getElementById('exercise-answer').classList.remove('hidden');
        
        // Guardar respuesta correcta
        this.correctAnswer = this.convertirBase(number, fromBase, toBase).resultado;
        this.currentExercise = { type: 'conversion', fromBase, toBase, number };
    }

    checkAnswer() {
        const userAnswer = document.getElementById('user-answer').value.toUpperCase();
        const isCorrect = userAnswer === this.correctAnswer.toString().toUpperCase();

        if (isCorrect) {
            this.correctAnswers++;
            alert('¡Correcto! 🎉');
        } else {
            alert(`Incorrecto. La respuesta correcta es: ${this.correctAnswer}`);
        }

        this.completedExercises++;
        this.updateProgress();
        
        // Limpiar para siguiente ejercicio
        document.getElementById('user-answer').value = '';
        document.getElementById('exercise-answer').classList.add('hidden');
    }

    updateProgress() {
        document.getElementById('completed-exercises').textContent = this.completedExercises;
        document.getElementById('correct-answers').textContent = this.correctAnswers;
        
        const percentage = this.completedExercises > 0 ? 
            (this.correctAnswers / this.completedExercises) * 100 : 0;
        
        document.getElementById('progress-bar').style.width = `${percentage}%`;
    }
    
}

function initMarqueeEffect() {
    const marqueeText = document.querySelector('.animate-marquee');
    if (marqueeText) {
        // Crear animación CSS dinámica
        const style = document.createElement('style');
        style.textContent = `
            @keyframes marquee {
                0% { transform: translateX(100%); }
                100% { transform: translateX(-100%); }
            }
            .animate-marquee {
                animation: marquee 30s linear infinite;
            }
            .animate-marquee:hover {
                animation-play-state: paused;
            }
        `;
        document.head.appendChild(style);
    }
}

// Inicializar la aplicación cuando se cargue la página
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SistemasNumericos();
});