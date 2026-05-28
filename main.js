"use strict";	//エラーをログに表示

const WIDTH = 720;			//画面幅
const HEIGHT = 520;			//画面高さ
const MESH = 24;			//１マスのサイズ
const MAG = 6;				//プレイヤー速度
const TIMER_INTERVAL = 33;	//更新間隔

var gStyle = "#00ffff";		//プレイヤーのカラー
var gX = WIDTH / 2;			//プレイヤーのX座標
var gY = HEIGHT - MESH * 3;	//プレイヤーのY座標
var gScore = 0;				//スコア
var gLife = 3;				//ライフ
//キー入力格納配列
var gKey = new Array( 100 );	
var gTimer;					//更新用タイマー
var gBall = [];				//ボール格納配列
var gScoreCount = 0;		//スコアのカウント用変数

//ボールのカラー格納配列
var gColor = ["#ff0000", "#ff00ff", "#00ff00", "#ffff00"];	

//ボールクラスを作成
class Ball
{
	constructor(c) //初期化
	{
		this.mX = WIDTH / 2;
		this.mY = MESH;
		let a = Math.random() * 2.5 + (Math.PI - 2.5) / 2;
		this.mDX = Math.cos(a);
		this.mDY = Math.sin(a);
		this.mStyle = gColor[c];
	}

	tick() //更新
	{
		//当たり判定処理
		if(IsInRect(this.mX, this.mY, gX, gY, MESH, MESH))
		{
			return(true);
		}	

		//ボールの移動処理
		this.mX += this.mDX;
		this.mY += this.mDY;

		//バウンド処理とスコア加算
		if(this.mX < MESH || this.mX > WIDTH - MESH)
		{
			this.mDX *= -1;
			this.mX += this.mDX;
			gScore++;
			gScoreCount++;
		}
		if(this.mY < MESH || this.mY > HEIGHT - MESH)
		{
			this.mDY *= -1;
			this.mY += this.mDY;
			gScore++;
			gScoreCount++;
		}
		return(false);

	}

	draw(g)	//描画
	{
		g.fillStyle = this.mStyle;
		g.fillRect(this.mX - MAG, this.mY - MAG, MAG * 2, MAG * 2);
	}
}

//当たり判定関数
function IsInRect(x, y, rx, ry, rw, rh)
{
	return(rx < x && x < rx + rw &&
		ry < y && y < ry + rh);
}

//初期化
function start()
{
	//キー入力格納配列の初期化
	for(var i = 0; i < 100; i++)
	{
		gKey[i] = 0;
	}

	//ボールを8つ生成
	for(var i = 0; i < 8; i++)
	{
		gBall.push(new Ball(i % 4));
	}
}

//更新
function tick()
{
	if(gLife <= 0) return;

	//プレイヤーの処理
	gX = Math.max(MESH, gX - gKey[37] * MAG);
	gX = Math.min(WIDTH - MESH * 2, gX + gKey[39] * MAG);
	gY = Math.max(MESH, gY - gKey[38] * MAG);
	gY = Math.min(HEIGHT - MESH * 2, gY + gKey[40] * MAG);

	//ボールの処理
	for(let i = 0; i < 2 + gScore / 40; i++)	//倍速で更新
	{
		for(let j = gBall.length - 1; j >= 0; j--)	//let b of gBall
		{
			if (gBall[j].tick())
			{
				gLife--;
				gStyle = gBall[j].mStyle;
				gBall.splice(j, 1);
			}
		}
	}

	if(gScoreCount >= 20)
	{
		gScoreCount = 0;

		//ボールを4つ生成
		for(let i = 0; i < 4; i++)
		{
			gBall.push(new Ball(i % 4));
		}
	}
}

//描画
function draw()
{
	let g = document.getElementById("main").getContext("2d");

	//ステージの描画
	g.fillStyle = "#ffffff";
	g.fillRect(0, 0, WIDTH, HEIGHT);
	g.fillStyle = "#000000";
	g.fillRect(MESH, MESH, WIDTH - MESH * 2, HEIGHT - MESH * 2);
	
	//プレイヤーの描画
	g.fillStyle = gStyle;
	g.fillRect(gX, gY, MESH, MESH);

	//ボールの描画
	for(let b of gBall)
	{
		b.draw(g);
	}

	//UIの描画
	g.font = "36px monospace";
	g.fillStyle = "#ffffff";
	g.fillText("SCORE " + gScore, MESH * 2, MESH * 2.5);
	g.fillText("LIFE " + gLife, MESH * 23, MESH * 2.5);

	if(gLife <= 0)
	{
		g.fillText("GAME OVER", WIDTH / 2 - MESH * 3, HEIGHT / 2);
	}
}

//一定の間隔で処理されるよう設定
function onPaint()
{
	if(!gTimer)
	{
		gTimer = performance.now();
	}
	
	if(gTimer + TIMER_INTERVAL < performance.now())
	{
		gTimer += TIMER_INTERVAL;
		tick();
		draw();
	}

	requestAnimationFrame(onPaint);
}

//キー入力時
window.onkeydown = function(ev)
{
	gKey[ev.keyCode] = 1;
}

window.onkeyup = function(ev)
{
	gKey[ev.keyCode] = 0;
}

window.onload = function()
{
	start();
	requestAnimationFrame(onPaint);
}
