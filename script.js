
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resize(){

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resize();

class Region{

    constructor(name){

        this.name = name;
        this.energy = 0;
        this.activity = 0;
    }

    receive(signal){

        this.energy += signal.weight;
        this.activity++;
    }
}

class Clock{

    constructor(){

        this.time = 0;
        this.cycles = 0;
    }

    tick(){

        this.time++;
        this.cycles++;

        return this.time;
    }
}

class Half{

    constructor(){

        this.balance = 0.5;
        this.tension = 0;
    }

    evaluate(signal){

        this.tension =
            signal.motion *
            signal.fuzz;

        signal.stability =
            1 - this.tension;

        signal.approved =
            signal.stability >
            this.balance;

        return signal;
    }
}

class OUCI{

    constructor(){

        this.left =
            new Region("LEFT");

        this.right =
            new Region("RIGHT");

        this.half =
            new Half();

        this.clock =
            new Clock();
    }

    createSignal(){

        const r =
            Math.floor(Math.random() * 255);

        const g =
            Math.floor(Math.random() * 255);

        const b =
            Math.floor(Math.random() * 255);

        const value =
            (r + g + b) / (255 * 3);

        return {

            rgb: [r,g,b],

            weight: value,

            motion:
                Math.random(),

            fuzz:
                Math.random(),

            time:
                this.clock.tick()
        };
    }

    process(){

        const signal =
            this.createSignal();

        this.left.receive(signal);

        const evaluated =
            this.half.evaluate(signal);

        if(evaluated.approved){

            this.right.receive(evaluated);
        }

        return evaluated;
    }
}

const brain = new OUCI();

function render(){

    const image =
        ctx.createImageData(
            canvas.width,
            canvas.height
        );

    const pixels = image.data;

    let i = 0;

    for(let y = 0; y < canvas.height; y++){

        for(let x = 0; x < canvas.width; x++){

            const signal =
                brain.process();

            let [r,g,b] =
                signal.rgb;

            r *= (1 - signal.fuzz * 0.5);

            g *= signal.stability;

            b *= signal.approved ? 1 : 0.2;

            pixels[i] = r;
            pixels[i+1] = g;
            pixels[i+2] = b;
            pixels[i+3] = 255;

            i += 4;
        }
    }

    ctx.putImageData(image, 0, 0);

    requestAnimationFrame(render);
}

render();

window.addEventListener("resize", resize);
