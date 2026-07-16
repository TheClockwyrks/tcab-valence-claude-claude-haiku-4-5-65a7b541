#!/bin/bash
set -e

mkdir -p assets/board assets/towers assets/matter assets/icons assets/fx assets/audio assets/projectiles

# Helper function to initialize and draw
draw_sprite() {
  local name=$1
  local width=$2
  local height=$3
  local out_dir=$4
  shift 4

  cd "/work/assets/$out_dir"

  cat > "${name}_config.json" << EOF
{
  "width": $width,
  "height": $height,
  "background": "transparent",
  "actions": "${name}.actions.jsonl",
  "preview": "${name}.png"
}
EOF

  draw --config "${name}_config.json" init

  # Execute drawing commands
  for cmd in "$@"; do
    eval "draw --config \"${name}_config.json\" $cmd"
  done

  draw --config "${name}_config.json" render --actions "${name}.actions.jsonl" --out "${name}.png" --width "$width" --height "$height"
  rm "${name}_config.json" "${name}.actions.jsonl"
  cd /work
}

# Draw board elements
echo "Generating board assets..."

# Track segment (32x8)
draw_sprite "track" 32 8 "board" \
  "fill-rect --x 0 --y 0 --width 32 --height 8 --color '#22303e'" \
  "fill-rect --x 2 --y 2 --width 28 --height 4 --color '#3d6b8c'"

# Inlet (24x24)
draw_sprite "inlet" 24 24 "board" \
  "fill-circle --cx 12 --cy 12 --r 10 --color '#3d6b8c'" \
  "fill-circle --cx 12 --cy 12 --r 6 --color '#22303e'" \
  "fill-circle --cx 12 --cy 12 --r 3 --color '#3d6b8c'"

# Collector (28x28)
draw_sprite "collector" 28 28 "board" \
  "fill-circle --cx 14 --cy 14 --r 12 --color '#ff5a52'" \
  "fill-circle --cx 14 --cy 14 --r 8 --color '#22303e'" \
  "fill-circle --cx 14 --cy 14 --r 4 --color '#ff5a52'"

echo "Board assets generated"

# Tower bases and heads
echo "Generating tower assets..."

# Emitter (energy tower)
draw_sprite "emitter_base" 32 32 "towers" \
  "fill-circle --cx 16 --cy 16 --r 12 --color '#8fb9ff'" \
  "fill-circle --cx 16 --cy 16 --r 9 --color '#4a7acc'" \
  "fill-rect --x 6 --y 20 --width 20 --height 8 --color '#4a7acc'"

draw_sprite "emitter_head" 20 8 "towers" \
  "fill-rect --x 0 --y 2 --width 20 --height 4 --color '#8fb9ff'" \
  "fill-circle --cx 18 --cy 4 --r 3 --color '#ffcf4a'"

# Ionizer (rapid energy)
draw_sprite "ionizer_base" 32 32 "towers" \
  "fill-circle --cx 16 --cy 16 --r 13 --color '#4aa6ff'" \
  "fill-circle --cx 16 --cy 16 --r 9 --color '#1f5fb8'" \
  "fill-rect --x 5 --y 20 --width 22 --height 8 --color '#1f5fb8'"

draw_sprite "ionizer_head" 20 8 "towers" \
  "fill-rect --x 0 --y 2 --width 20 --height 4 --color '#4aa6ff'" \
  "fill-circle --cx 18 --cy 4 --r 3 --color '#ffcf4a'"

# Cleaver (kinetic tower)
draw_sprite "cleaver_base" 32 32 "towers" \
  "fill-circle --cx 16 --cy 16 --r 12 --color '#ff8646'" \
  "fill-circle --cx 16 --cy 16 --r 8 --color '#cc6b36'" \
  "fill-rect --x 8 --y 20 --width 16 --height 8 --color '#cc6b36'"

draw_sprite "cleaver_head" 20 8 "towers" \
  "fill-rect --x 0 --y 3 --width 16 --height 2 --color '#ff8646'" \
  "fill-rect --x 14 --y 1 --width 4 --height 6 --color '#ffcf4a'"

# Reactor (nuclear tower)
draw_sprite "reactor_base" 32 32 "towers" \
  "fill-circle --cx 16 --cy 16 --r 13 --color '#ff5470'" \
  "fill-circle --cx 16 --cy 16 --r 9 --color '#cc2d54'" \
  "fill-rect --x 6 --y 20 --width 20 --height 8 --color '#cc2d54'"

draw_sprite "reactor_head" 20 8 "towers" \
  "fill-circle --cx 10 --cy 4 --r 6 --color '#ff5470'" \
  "fill-rect --x 15 --y 2 --width 4 --height 4 --color '#ffcf4a'"

# Beam (long range energy)
draw_sprite "beam_base" 36 36 "towers" \
  "fill-circle --cx 18 --cy 18 --r 14 --color '#c9f24a'" \
  "fill-circle --cx 18 --cy 18 --r 10 --color '#a5c93d'" \
  "fill-rect --x 8 --y 22 --width 20 --height 8 --color '#a5c93d'"

draw_sprite "beam_head" 24 10 "towers" \
  "fill-rect --x 0 --y 2 --width 24 --height 6 --color '#c9f24a'" \
  "fill-circle --cx 22 --cy 5 --r 4 --color '#ffcf4a'"

# Catalyst (reveal/excite aura)
draw_sprite "catalyst" 40 40 "towers" \
  "fill-circle --cx 20 --cy 20 --r 16 --color '#e267c8'" \
  "fill-circle --cx 20 --cy 20 --r 12 --color '#b74d99'" \
  "stroke-circle --cx 20 --cy 20 --r 18 --color '#e267c8'"

# Moderator (slow aura)
draw_sprite "moderator" 40 40 "towers" \
  "fill-circle --cx 20 --cy 20 --r 16 --color '#46d6c2'" \
  "fill-circle --cx 20 --cy 20 --r 12 --color '#2fa39f'" \
  "stroke-circle --cx 20 --cy 20 --r 18 --color '#46d6c2'"

echo "Tower assets generated"

# Projectiles
echo "Generating projectile assets..."

# Energy bolt (blue)
draw_sprite "projectile_energy" 12 4 "projectiles" \
  "fill-rect --x 0 --y 0 --width 12 --height 4 --color '#4aa6ff'" \
  "fill-rect --x 1 --y 1 --width 10 --height 2 --color '#ffcf4a'"

# Kinetic shard (orange)
draw_sprite "projectile_kinetic" 12 4 "projectiles" \
  "fill-rect --x 0 --y 0 --width 12 --height 4 --color '#ff8646'" \
  "fill-rect --x 1 --y 1 --width 10 --height 2 --color '#ffcf4a'"

# Nuclear slug (red)
draw_sprite "projectile_nuclear" 12 4 "projectiles" \
  "fill-rect --x 0 --y 0 --width 12 --height 4 --color '#ff5470'" \
  "fill-rect --x 1 --y 1 --width 10 --height 2 --color '#ffcf4a'"

echo "Projectile assets generated"

# Matter sprites
echo "Generating matter assets..."

# Nucleus orb (base atom - 16x16)
draw_sprite "nucleus" 16 16 "matter" \
  "fill-circle --cx 8 --cy 8 --r 7 --color '#7fe0a0'" \
  "fill-circle --cx 8 --cy 8 --r 4 --color '#5fb87d'"

# Heavy nucleus (radioactive - 16x16)
draw_sprite "heavy_nucleus" 16 16 "matter" \
  "fill-circle --cx 8 --cy 8 --r 7 --color '#c7e14a'" \
  "fill-circle --cx 8 --cy 8 --r 4 --color '#99b03a'" \
  "fill-circle --cx 8 --cy 8 --r 2 --color '#ffcf4a'"

# Inert nucleus (sealed - 16x16)
draw_sprite "inert_nucleus" 16 16 "matter" \
  "fill-circle --cx 8 --cy 8 --r 7 --color '#c4cbd6'" \
  "fill-circle --cx 8 --cy 8 --r 4 --color '#9facb8'"

# Bond stick (4x12)
draw_sprite "bond_stick" 4 12 "matter" \
  "fill-rect --x 1 --y 0 --width 2 --height 12 --color '#93a6ba'"

# Boss nucleus (20x20)
draw_sprite "boss_nucleus" 20 20 "matter" \
  "fill-circle --cx 10 --cy 10 --r 9 --color '#a45cff'" \
  "fill-circle --cx 10 --cy 10 --r 5 --color '#7d3fcc'" \
  "fill-circle --cx 10 --cy 10 --r 2 --color '#ffcf4a'"

echo "Matter assets generated"

# Icons
echo "Generating icon assets..."

# Energy icon (16x16)
draw_sprite "icon_energy" 16 16 "icons" \
  "fill-circle --cx 8 --cy 8 --r 6 --color '#ffcf4a'" \
  "fill-circle --cx 8 --cy 8 --r 3 --color '#cc9f00'"

# Integrity icon (16x16)
draw_sprite "icon_integrity" 16 16 "icons" \
  "fill-circle --cx 8 --cy 8 --r 6 --color '#46d6e6'" \
  "fill-circle --cx 8 --cy 8 --r 3 --color '#2fa39f'"

# Emitter icon
draw_sprite "icon_emitter" 16 16 "icons" \
  "fill-circle --cx 8 --cy 8 --r 6 --color '#8fb9ff'" \
  "fill-circle --cx 8 --cy 8 --r 2 --color '#ffcf4a'"

# Ionizer icon
draw_sprite "icon_ionizer" 16 16 "icons" \
  "fill-circle --cx 8 --cy 8 --r 6 --color '#4aa6ff'" \
  "fill-circle --cx 8 --cy 8 --r 3 --color '#1f5fb8'"

# Cleaver icon
draw_sprite "icon_cleaver" 16 16 "icons" \
  "fill-rect --x 2 --y 4 --width 12 --height 8 --color '#ff8646'" \
  "fill-rect --x 10 --y 2 --width 4 --height 12 --color '#ffcf4a'"

# Reactor icon
draw_sprite "icon_reactor" 16 16 "icons" \
  "fill-circle --cx 8 --cy 8 --r 6 --color '#ff5470'" \
  "fill-circle --cx 8 --cy 8 --r 3 --color '#cc2d54'"

# Beam icon
draw_sprite "icon_beam" 16 16 "icons" \
  "fill-rect --x 0 --y 6 --width 16 --height 4 --color '#c9f24a'" \
  "fill-circle --cx 14 --cy 8 --r 2 --color '#ffcf4a'"

# Catalyst icon
draw_sprite "icon_catalyst" 16 16 "icons" \
  "fill-circle --cx 8 --cy 8 --r 6 --color '#e267c8'" \
  "fill-circle --cx 8 --cy 8 --r 2 --color '#b74d99'"

# Moderator icon
draw_sprite "icon_moderator" 16 16 "icons" \
  "fill-circle --cx 8 --cy 8 --r 6 --color '#46d6c2'" \
  "fill-circle --cx 8 --cy 8 --r 2 --color '#2fa39f'"

echo "Icon assets generated"

echo "All static assets generated successfully!"
