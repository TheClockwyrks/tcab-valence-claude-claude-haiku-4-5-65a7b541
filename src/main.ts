import Game from './game';

const container = document.getElementById('app')!;
const game = new Game(container);
game.run();
