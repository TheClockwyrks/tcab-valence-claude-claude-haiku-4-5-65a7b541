#!/bin/bash
set -e

mkdir -p assets/matter/electrons assets/towers/animations assets/matter/boss

echo "Generating animated sprites..."

# Generate electron orbiting animation (4 frames)
echo "Generating electron orbit animation..."
cd /work/assets/matter/electrons

cat > electrons_config.json << 'EOF'
{
  "width": 16,
  "height": 16,
  "background": "transparent",
  "frames": [0, 1, 2, 3],
  "actions": "electrons.actions.jsonl",
  "preview": "preview.png"
}
EOF

draw-sheet --config electrons_config.json init

# Frame 0: nucleus with electron on right
draw-sheet --config electrons_config.json --frame 0 fill-circle --cx 8 --cy 8 --r 2 --color '#eaf3ff'
draw-sheet --config electrons_config.json --frame 0 fill-circle --cx 12 --cy 8 --r 1 --color '#eaf3ff'

# Frame 1: nucleus with electron on bottom
draw-sheet --config electrons_config.json --frame 1 fill-circle --cx 8 --cy 8 --r 2 --color '#eaf3ff'
draw-sheet --config electrons_config.json --frame 1 fill-circle --cx 8 --cy 12 --r 1 --color '#eaf3ff'

# Frame 2: nucleus with electron on left
draw-sheet --config electrons_config.json --frame 2 fill-circle --cx 8 --cy 8 --r 2 --color '#eaf3ff'
draw-sheet --config electrons_config.json --frame 2 fill-circle --cx 4 --cy 8 --r 1 --color '#eaf3ff'

# Frame 3: nucleus with electron on top
draw-sheet --config electrons_config.json --frame 3 fill-circle --cx 8 --cy 8 --r 2 --color '#eaf3ff'
draw-sheet --config electrons_config.json --frame 3 fill-circle --cx 8 --cy 4 --r 1 --color '#eaf3ff'

# Render each frame
draw-sheet --config electrons_config.json render --actions electrons.actions.jsonl --out electron_0.png --width 16 --height 16
draw-sheet --config electrons_config.json render --actions electrons.actions.jsonl --out electron_1.png --width 16 --height 16 --frame 1
draw-sheet --config electrons_config.json render --actions electrons.actions.jsonl --out electron_2.png --width 16 --height 16 --frame 2
draw-sheet --config electrons_config.json render --actions electrons.actions.jsonl --out electron_3.png --width 16 --height 16 --frame 3

rm electrons_config.json electrons.actions.jsonl

echo "Electron animations generated"

# Generate tower firing animations for each tower type
echo "Generating tower firing animations..."

cd /work/assets/towers/animations

# Emitter firing (3 frames)
cat > emitter_fire_config.json << 'EOF'
{
  "width": 20,
  "height": 8,
  "background": "transparent",
  "frames": [0, 1, 2],
  "actions": "emitter_fire.actions.jsonl",
  "preview": "preview.png"
}
EOF

draw-sheet --config emitter_fire_config.json init

draw-sheet --config emitter_fire_config.json --frame 0 fill-rect --x 0 --y 2 --width 20 --height 4 --color '#8fb9ff'
draw-sheet --config emitter_fire_config.json --frame 0 fill-circle --cx 18 --cy 4 --r 3 --color '#ffcf4a'

draw-sheet --config emitter_fire_config.json --frame 1 fill-rect --x 0 --y 2 --width 20 --height 4 --color '#4aa6ff'
draw-sheet --config emitter_fire_config.json --frame 1 fill-circle --cx 18 --cy 4 --r 4 --color '#ffcf4a'

draw-sheet --config emitter_fire_config.json --frame 2 fill-rect --x 0 --y 2 --width 20 --height 4 --color '#8fb9ff'
draw-sheet --config emitter_fire_config.json --frame 2 fill-circle --cx 18 --cy 4 --r 3 --color '#ffcf4a'

draw-sheet --config emitter_fire_config.json render --actions emitter_fire.actions.jsonl --out emitter_fire_0.png --width 20 --height 8
draw-sheet --config emitter_fire_config.json render --actions emitter_fire.actions.jsonl --out emitter_fire_1.png --width 20 --height 8 --frame 1
draw-sheet --config emitter_fire_config.json render --actions emitter_fire.actions.jsonl --out emitter_fire_2.png --width 20 --height 8 --frame 2

rm emitter_fire_config.json emitter_fire.actions.jsonl

echo "Tower firing animations generated"

# Generate boss wobble animation (4 frames)
echo "Generating boss animations..."

cd /work/assets/matter/boss

cat > boss_wobble_config.json << 'EOF'
{
  "width": 20,
  "height": 20,
  "background": "transparent",
  "frames": [0, 1, 2, 3],
  "actions": "boss_wobble.actions.jsonl",
  "preview": "preview.png"
}
EOF

draw-sheet --config boss_wobble_config.json init

# Frames with slight size variation to create wobble effect
draw-sheet --config boss_wobble_config.json --frame 0 fill-circle --cx 10 --cy 10 --r 9 --color '#a45cff'
draw-sheet --config boss_wobble_config.json --frame 0 fill-circle --cx 10 --cy 10 --r 5 --color '#7d3fcc'

draw-sheet --config boss_wobble_config.json --frame 1 fill-circle --cx 10 --cy 10 --r 8 --color '#a45cff'
draw-sheet --config boss_wobble_config.json --frame 1 fill-circle --cx 10 --cy 10 --r 5 --color '#7d3fcc'

draw-sheet --config boss_wobble_config.json --frame 2 fill-circle --cx 10 --cy 10 --r 9 --color '#a45cff'
draw-sheet --config boss_wobble_config.json --frame 2 fill-circle --cx 10 --cy 10 --r 5 --color '#7d3fcc'

draw-sheet --config boss_wobble_config.json --frame 3 fill-circle --cx 10 --cy 10 --r 8 --color '#a45cff'
draw-sheet --config boss_wobble_config.json --frame 3 fill-circle --cx 10 --cy 10 --r 5 --color '#7d3fcc'

draw-sheet --config boss_wobble_config.json render --actions boss_wobble.actions.jsonl --out boss_wobble_0.png --width 20 --height 20
draw-sheet --config boss_wobble_config.json render --actions boss_wobble.actions.jsonl --out boss_wobble_1.png --width 20 --height 20 --frame 1
draw-sheet --config boss_wobble_config.json render --actions boss_wobble.actions.jsonl --out boss_wobble_2.png --width 20 --height 20 --frame 2
draw-sheet --config boss_wobble_config.json render --actions boss_wobble.actions.jsonl --out boss_wobble_3.png --width 20 --height 20 --frame 3

rm boss_wobble_config.json boss_wobble.actions.jsonl

echo "Boss animations generated"

echo "All animations generated successfully!"
