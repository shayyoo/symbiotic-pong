// GLOBAL VARIABLES
var DIRECTION = { IDLE:0, UP:1, DOWN:2, LEFT:3, RIGHT:4 };
var rounds = [5,5,3,3,2];

// Load ball image
var ballImage = new Image();
ballImage.src = 'ball.png'; // Replace with your ball image path

// BALL OBJECT
var Ball = {
    new: function(incrementedSpeed) {
        var size = this.canvas.height * 0.12; // 12% of canvas height
        return {
            width: size,
            height: size,
            x: (this.canvas.width/2) - size/2,
            y: (this.canvas.height/2) - size/2,
            moveX: DIRECTION.IDLE,
            moveY: DIRECTION.IDLE,
            speed: incrementedSpeed || this.canvas.height * 0.007
        };
    }
};

// AI / PLAYER OBJECT
var Ai = {
    new: function(side) {
        var width = this.canvas.width * 0.02;
        var height = this.canvas.height * 0.18;
        return {
            width: width,
            height: height,
            x: side==='left'?this.canvas.width*0.1:this.canvas.width*0.88,
            y: (this.canvas.height/2) - height/2,
            score: 0,
            move: DIRECTION.IDLE,
            speed: this.canvas.height * 0.008
        };
    }
};

var Game = {
    initialize: function() {
        this.canvas = document.querySelector('canvas');
        this.context = this.canvas.getContext('2d');

        // Medium size responsive canvas
        this.canvas.width = Math.min(window.innerWidth * 0.9, 900);
        this.canvas.height = this.canvas.width * 0.6;

        this.player = Ai.new.call(this,'left');
        this.ai = Ai.new.call(this,'right');
        this.ball = Ball.new.call(this);

        this.running = false;
        this.over = false;
        this.turn = this.ai;
        this.timer = this.round = 0;

        Pong.listen();
        Pong.loop();
    },

    update: function() {
        if (!this.over) {
            // Ball movement
            if(this.ball.x<=0) Pong._resetTurn.call(this,this.ai,this.player);
            if(this.ball.x>=this.canvas.width-this.ball.width) Pong._resetTurn.call(this,this.player,this.ai);
            if(this.ball.y<=0) this.ball.moveY=DIRECTION.DOWN;
            if(this.ball.y>=this.canvas.height-this.ball.height) this.ball.moveY=DIRECTION.UP;

            if(this.player.move===DIRECTION.UP) this.player.y -= this.player.speed;
            if(this.player.move===DIRECTION.DOWN) this.player.y += this.player.speed;

            if(Pong._turnDelayIsOver.call(this) && this.turn){
                this.ball.moveX = this.turn===this.player?DIRECTION.LEFT:DIRECTION.RIGHT;
                this.ball.moveY = [DIRECTION.UP,DIRECTION.DOWN][Math.round(Math.random())];
                this.ball.y = Math.random()*(this.canvas.height - this.ball.height);
                this.turn=null;
            }

            if(this.player.y<=0)this.player.y=0;
            if(this.player.y>=this.canvas.height-this.player.height)this.player.y=this.canvas.height-this.player.height;

            if(this.ball.moveY===DIRECTION.UP)this.ball.y -= this.ball.speed/1.5;
            if(this.ball.moveY===DIRECTION.DOWN)this.ball.y += this.ball.speed/1.5;
            if(this.ball.moveX===DIRECTION.LEFT)this.ball.x -= this.ball.speed;
            if(this.ball.moveX===DIRECTION.RIGHT)this.ball.x += this.ball.speed;

            // AI movement
            if(this.ball.moveX===DIRECTION.RIGHT){
                if(this.ball.y<this.ai.y+this.ai.height/2)this.ai.y -= this.ai.speed/1.5;
                if(this.ball.y>this.ai.y+this.ai.height/2)this.ai.y += this.ai.speed/1.5;
            }
            if(this.ai.y>=this.canvas.height-this.ai.height)this.ai.y=this.canvas.height-this.ai.height;
            if(this.ai.y<=0)this.ai.y=0;

            // Collision with paddles
            if(this.ball.x-this.ball.width<=this.player.x && this.ball.x>=this.player.x-this.player.width){
                if(this.ball.y<=this.player.y+this.player.height && this.ball.y+this.ball.height>=this.player.y){
                    this.ball.x=this.player.x+this.ball.width;
                    this.ball.moveX=DIRECTION.RIGHT;
                }
            }
            if(this.ball.x-this.ball.width<=this.ai.x && this.ball.x>=this.ai.x-this.ai.width){
                if(this.ball.y<=this.ai.y+this.ai.height && this.ball.y+this.ball.height>=this.ai.y){
                    this.ball.x=this.ai.x-this.ball.width;
                    this.ball.moveX=DIRECTION.LEFT;
                }
            }
        }

        // Score check
        if(this.player.score===rounds[this.round]){
            this.round++;
            this.player.score=this.ai.score=0;
        }
        if(this.ai.score===rounds[this.round]){
            this.round++;
            this.player.score=this.ai.score=0;
        }
    },

    draw: function() {
        // Background
        this.context.fillStyle = '#c0fc5c';
        this.context.fillRect(0,0,this.canvas.width,this.canvas.height);

        // Paddles
        this.context.fillStyle='#000000';
        this.context.fillRect(this.player.x,this.player.y,this.player.width,this.player.height);
        this.context.fillRect(this.ai.x,this.ai.y,this.ai.width,this.ai.height);

        // Ball
        if(Pong._turnDelayIsOver.call(this)){
            this.context.drawImage(ballImage,this.ball.x,this.ball.y,this.ball.width,this.ball.height);
        }

        // Center dashed line
        this.context.beginPath();
        this.context.setLineDash([17,15]);
        this.context.moveTo(this.canvas.width/2,this.canvas.height-100);
        this.context.lineTo(this.canvas.width/2,100);
        this.context.lineWidth=8;
        this.context.strokeStyle='#000000';
        this.context.stroke();

        // Scores
        this.context.font='50px Courier New';
        this.context.fillText(this.player.score.toString(),(this.canvas.width/2)-150,70);
        this.context.fillText(this.ai.score.toString(),(this.canvas.width/2)+150,70);
    },

    loop: function(){
        Pong.update();
        Pong.draw();
        requestAnimationFrame(Pong.loop);
    },

    listen: function(){
        // Desktop keyboard controls
        document.addEventListener('keydown',function(key){
            if(key.keyCode===38||key.keyCode===87) Pong.player.move=DIRECTION.UP;
            if(key.keyCode===40||key.keyCode===83) Pong.player.move=DIRECTION.DOWN;
        });
        document.addEventListener('keyup',function(key){
            Pong.player.move=DIRECTION.IDLE;
        });

        // Mobile touch controls
        document.addEventListener('touchstart', handleTouch);
        document.addEventListener('touchmove', handleTouch);
        document.addEventListener('touchend', function(){ Pong.player.move=DIRECTION.IDLE; });

        function handleTouch(e){
            let touch = e.touches[0];
            if(touch.clientY < Pong.player.y + Pong.player.height / 2){
                Pong.player.move = DIRECTION.UP;
            } else {
                Pong.player.move = DIRECTION.DOWN;
            }
        }
    },

    _resetTurn:function(victor,loser){
        this.ball=Ball.new.call(this,this.ball.speed);
        this.turn=loser;
        this.timer=(new Date()).getTime();
        victor.score++;
    },

    _turnDelayIsOver:function(){
        return ((new Date()).getTime()-this.timer>=1000);
    }
};

// Start game after ball image loads
var Pong = Object.assign({}, Game);
ballImage.onload = function(){ Pong.initialize(); };
