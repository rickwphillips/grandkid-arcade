'use client';

import { Box, Typography, Chip } from '@mui/material';
import { PageContainer } from '@/app/components/PageContainer';
import { APP_VERSION } from '@/app/lib/version';

interface Change {
  icon: string;
  text: string;
}

interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  changes: Change[];
}

const changelog: ChangelogEntry[] = [
  {
    version: '1.13.7',
    date: '2026-12-28',
    title: 'Accessibility & Fixes',
    changes: [
      { icon: '♿', text: 'Screen readers now announce which player is selected, which Word Search cells are found or selected, and what the Jigsaw board is' },
      { icon: '🐛', text: 'A malformed interests list can no longer break the Grandkids page; each interest must be a short piece of text' },
      { icon: '🔧', text: 'Upgraded Next.js to 16.5.3, a bug-fix release' },
    ],
  },
  {
    version: '1.13.6',
    date: '2026-12-28',
    title: 'Security Update',
    changes: [
      { icon: '🔒', text: 'Cleared an advisory in a development tool: a denial-of-service flaw in the parse5 HTML parser (GHSA-wp8c-jm64-5g84)' },
    ],
  },
  {
    version: '1.13.5',
    date: '2026-12-18',
    title: 'Security Update',
    changes: [
      { icon: '🔒', text: 'Upgraded Next.js to 16.5.2, the December 15 security release, fixing a middleware authorization bypass, a credential disclosure through Server Action redirects, two denial-of-service issues, and a cross-site scripting flaw' },
      { icon: '🔒', text: 'Cleared two advisories in development tools: a critical remote-code-execution flaw in vite (GHSA-p4f5-76q4-ffq7) and a semver denial of service (GHSA-rfgr-cjwv-66j6)' },
    ],
  },
  {
    version: '1.13.4',
    date: '2026-10-20',
    title: 'Security Update',
    changes: [
      { icon: '🔒', text: 'Upgraded Next.js to 16.4.2, fixing a critical remote-code-execution flaw in the image optimizer (CVE-2026-96889), a cached-data disclosure, a Server Actions denial of service, and a catch-all route auth bypass' },
    ],
  },
  {
    version: '1.13.3',
    date: '2026-10-07',
    title: 'Security & Hardening',
    changes: [
      { icon: '🔒', text: 'Upgraded Next.js to 16.3.8, fixing CVE-2026-94483 (SSRF) and CVE-2026-94484/5/6' },
      { icon: '🛡️', text: 'Patched dependency vulnerabilities including source-map-js, brace-expansion, js-yaml, sharp, and undici' },
      { icon: '🔐', text: 'Grandkid writes now require admin; PHP input validation hardened and the hangman answer key gated' },
      { icon: '🐛', text: 'Fixed a Simon Says false game over, a Whack-a-Mole stale timer, and Jigsaw progress loss when toggling theme' },
      { icon: '♿', text: 'Added keyboard and screen-reader support to Simon Says and Math Flash Cards' },
    ],
  },
  {
    version: '1.13.2',
    date: '2026-03-11',
    title: 'Game Card Icons',
    changes: [
      { icon: '🖼️', text: 'Custom icons for all 7 games — Picture Matcher, Slide Puzzle, Connect 4, Hangman, Word Search, Math Flash Cards, and Simon Says' },
      { icon: '✂️', text: 'White backgrounds removed from icons; transparent PNGs generated from high-res originals' },
    ],
  },
  {
    version: '1.13.1',
    date: '2026-03-11',
    title: 'Golden Mole & Mallet Cursor',
    changes: [
      { icon: '✨', text: 'Golden mole variant appears rarely (~15% chance) and is worth 10× points — never spawns two in a row' },
      { icon: '🔔', text: 'Distinct bell-chime victory sound when a golden mole is whacked' },
      { icon: '🔨', text: 'Animated mallet cursor replaces the static CSS cursor — swings through on every hit with a 4-frame windup/impact/rebound animation' },
      { icon: '👆', text: 'Hit detection switched to onPointerDown with touchAction:manipulation — fixes missed taps on edge holes' },
      { icon: '⭕', text: 'Holes are now true circles using aspectRatio:1' },
      { icon: '🐹', text: 'Larger mole sprite (200×219) regenerated from original high-resolution source' },
    ],
  },
  {
    version: '1.13.0',
    date: '2026-03-11',
    title: 'Whack-a-Mole',
    changes: [
      { icon: '🐹', text: 'New game: Whack-a-Mole — tap moles before they duck back into their holes, 30 second rounds' },
      { icon: '⚡', text: 'Three difficulty levels: Easy (1 mole), Medium (2 moles), Hard (3 moles at once, faster spawns)' },
      { icon: '🔨', text: 'Satisfying whack sound and flash on each hit; fanfare on round end' },
      { icon: '🏆', text: 'Points scale with difficulty — 5/10/15 pts per mole; score saved on completion' },
    ],
  },
  {
    version: '1.12.0',
    date: '2026-03-11',
    title: 'Simon Says',
    changes: [
      { icon: '🟢', text: 'New game: Simon Says — watch the color sequence and repeat it back; each round adds one more color' },
      { icon: '⚡', text: 'Three difficulty levels with increasing flash speeds: Easy (800ms), Medium (500ms), Hard (300ms)' },
      { icon: '🏆', text: 'Points scale with difficulty — 5/10/15 pts per completed round; score saved on game over' },
    ],
  },
  {
    version: '1.11.0',
    date: '2026-03-09',
    title: 'Math Flash Cards',
    changes: [
      { icon: '🔢', text: 'New game: Math Flash Cards — solve 10 math problems per round with 4 multiple-choice answers and instant feedback' },
      { icon: '📊', text: 'Three difficulty levels: Easy (addition up to 10), Medium (add & subtract up to 20), Hard (all four operations)' },
      { icon: '🏆', text: 'Earn 10 points per correct answer; score saved to your profile on completion' },
      { icon: '📈', text: 'Progress bar shows how far through the round you are; correct answer always highlighted on wrong guess' },
    ],
  },
  {
    version: '1.10.0',
    date: '2026-03-05',
    title: 'Jigsaw Puzzle',
    changes: [
      { icon: '🧩', text: 'New game: Jigsaw Puzzle — drag and drop true interlocking puzzle-shaped pieces to rebuild the picture, powered by headbreaker + Konva canvas' },
      { icon: '🖼️', text: 'Uses the same uploaded puzzle images as Slide Puzzle; pick any image and difficulty before starting' },
      { icon: '📐', text: 'Three difficulty levels — Easy (3×3), Medium (4×4), Hard (5×5) — auto-selected based on the grandkid\'s age' },
      { icon: '🔒', text: 'Pieces and groups are clamped to the canvas on drop so nothing gets lost off-screen' },
      { icon: '🏆', text: 'Win screen replaces the canvas with the completed image so you can admire the full picture' },
      { icon: '🔀', text: 'Slide Puzzle icon updated to avoid duplicating the new puzzle piece emoji' },
      { icon: '🎂', text: 'Age display on game cards updated to "Ages X+" rather than showing a max age of 18' },
    ],
  },
  {
    version: '1.9.0',
    date: '2026-03-01',
    title: 'Admin Settings Consolidation',
    changes: [
      { icon: '🛠️', text: 'Merged Puzzle Images, Hangman Words, and Word Search admin into a single Admin Settings page with collapsible accordions — one section open at a time' },
      { icon: '🖱️', text: 'Puzzle Images list now shows a hover preview — lazy-loads the image after 500ms and appears at the cursor position' },
      { icon: '🔗', text: 'Home page admin nav simplified to a single Admin chip (admin-only)' },
    ],
  },
  {
    version: '1.8.4',
    date: '2026-02-26',
    title: 'Game Engine Documentation',
    changes: [
      { icon: '📐', text: 'Added PlantUML component and sequence diagrams for all 5 game engines (Connect-4, Hangman, Slide Puzzle, Color Match, Word Search)' },
      { icon: '📖', text: 'Added per-game engine reference docs covering state machines, data structures, algorithms, and scoring rules' },
    ],
  },
  {
    version: '1.8.3',
    date: '2026-02-24',
    title: 'Connect 4 Polish & UI Fixes',
    changes: [
      { icon: '⏱️', text: 'Connect 4 — win overlay, action buttons, and turn indicator all delay 1.2s so you can see the winning move before results appear' },
      { icon: '🏆', text: 'Connect 4 — turn indicator changes to "Red Wins!" / "Yellow Wins!" instead of disappearing' },
      { icon: '🔢', text: 'Connect 4 — move counter now counts rounds (one per player turn), not individual drops' },
      { icon: '🕳️', text: 'Connect 4 — removed outer glow shadow on board, added inner depth shadow on holes' },
      { icon: '✖️', text: 'Win badge close button now correctly anchors to top-right corner' },
      { icon: '📐', text: 'Win badge width constrained to the game board on all games' },
      { icon: '🎲', text: 'Slide Puzzle — initial image is now randomly selected each time' },
    ],
  },
  {
    version: '1.8.2',
    date: '2026-02-23',
    title: 'Versioned DB Migrations',
    changes: [
      { icon: '🗄️', text: 'Deploy script now applies versioned DB migrations automatically — schema changes run before PHP deploy and are tracked in schema_migrations table' },
    ],
  },
  {
    version: '1.8.1',
    date: '2026-02-22',
    title: 'Coverage Reporting',
    changes: [
      { icon: '📊', text: 'V8 coverage reporting — npm run test:coverage shows per-file line/branch/function percentages' },
      { icon: '✅', text: 'Game logic files at 93–100% line coverage; gameRegistry and GameCard at 100%' },
    ],
  },
  {
    version: '1.8.0',
    date: '2026-02-22',
    title: 'Test Suite',
    changes: [
      { icon: '🧪', text: 'Added Vitest test suite — 115 tests across 10 files' },
      { icon: '🎮', text: 'Unit tests for all 4 game engines: Connect 4, Hangman, Word Search, Slide Puzzle' },
      { icon: '📦', text: 'Registry, hook, API, and component tests with full mocking' },
      { icon: '⚡', text: 'npm run test:run for one-shot, npm run test for watch mode' },
    ],
  },
  {
    version: '1.7.0',
    date: '2026-02-19',
    title: 'Settings & Auth',
    changes: [
      { icon: '⚙️', text: 'Game Settings moved to a dedicated page — all players can now adjust their settings' },
      { icon: '🔧', text: 'Settings chip added to the home screen nav bar' },
      { icon: '👤', text: 'Added "kids" user account — non-admin login for day-to-day play' },
      { icon: '🔑', text: 'Fixed logout not working when switching between apps' },
      { icon: '🆔', text: 'Auth user IDs upgraded to UUIDs' },
    ],
  },
  {
    version: '1.6.0',
    date: '2026-02-19',
    title: 'Word Search',
    changes: [
      { icon: '🔍', text: 'Added Word Search — find all the hidden words in the grid!' },
      { icon: '🐾', text: '6 starter themes: Animals, Colors, Family, Nature, Dinosaurs, Space' },
      { icon: '👆', text: 'Click the first and last letter of a word to select it' },
      { icon: '🟢', text: 'Easy mode: tap a word in the list to find it instantly (no score for taps)' },
      { icon: '👁️', text: 'Hard mode: word list is hidden — tap to reveal at 50% point penalty' },
      { icon: '🏆', text: '100 pts per word found on grid + 500 pt completion bonus' },
      { icon: '🔧', text: 'Admin page to create themes and manage words' },
    ],
  },
  {
    version: '1.5.0',
    date: '2026-02-16',
    title: 'Hangman',
    changes: [
      { icon: '🔤', text: 'Added Hangman — guess the word letter by letter!' },
      { icon: '🎈', text: 'Ella-Grace sees colorful balloons popping on wrong guesses' },
      { icon: '🚀', text: 'Mason sees a rocket falling apart on wrong guesses' },
      { icon: '🎚️', text: 'Three difficulty levels: Easy (single words), Medium (short phrases), Hard (long phrases)' },
      { icon: '🐶', text: 'Words feature family names and dog names — Copper, Penny, Lulu, Luna & Stella' },
      { icon: '⌨️', text: 'On-screen QWERTY keyboard with color-coded correct/wrong feedback' },
      { icon: '🔧', text: 'Admin page for managing hangman words and phrases' },
    ],
  },
  {
    version: '1.4.0',
    date: '2026-02-15',
    title: 'Game Settings',
    changes: [
      { icon: '🔇', text: 'Toggle love messages on/off per device from the admin page' },
      { icon: '🎈', text: 'Toggle floating icons (hearts, balloons) on/off per device' },
      { icon: '💾', text: 'Settings persist in browser localStorage — no login required' },
    ],
  },
  {
    version: '1.3.0',
    date: '2026-02-15',
    title: 'Slide Puzzle Solver',
    changes: [
      { icon: '🪄', text: 'Solve button auto-solves 3x3, 4x4, and 5x5 puzzles with animated tile moves' },
      { icon: '⏹️', text: 'Cancel solve mid-animation to resume playing manually' },
      { icon: '🏅', text: 'Win badge overlays the completed puzzle — dismiss to admire your work' },
      { icon: '👀', text: 'Hint and Solve buttons hidden by default — reveal with Show Hint' },
      { icon: '🚫', text: 'Auto-solved puzzles skip score submission' },
      { icon: '📋', text: 'Image selection changed to a dropdown list' },
      { icon: '📱', text: 'Slide Puzzle and Picture Matcher scale to fit any screen size' },
      { icon: '🧩', text: 'Shared WinBadge component — consistent win overlay across all games' },
      { icon: '🃏', text: 'Hard mode Picture Matcher uses 6-column grid to fit phone screens' },
    ],
  },
  {
    version: '1.2.0',
    date: '2026-02-13',
    title: 'Picture Matcher & Difficulty',
    changes: [
      { icon: '🖼️', text: 'Renamed Color Match to Picture Matcher' },
      { icon: '🎚️', text: 'Three difficulty levels: Easy (6 pairs), Medium (8 pairs), Hard (12 pairs)' },
      { icon: '🃏', text: 'Difficulty select screen before each game with New Game button' },
      { icon: '👶', text: 'Age range expanded to 3-18 for all skill levels' },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-02-13',
    title: 'Connect 4 & Image Cards',
    changes: [
      { icon: '🔴', text: 'Added Connect 4 — play against the computer or a friend' },
      { icon: '🤖', text: 'Simple AI opponent that blocks wins and plays strategically' },
      { icon: '🎯', text: 'Realistic piece drop animation with board mask effect' },
      { icon: '🖼️', text: 'Color Match now uses uploaded puzzle images as card faces' },
      { icon: '🃏', text: 'Remaining card pairs filled with emoji fallbacks' },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-02-13',
    title: 'Love Messages & Color Match',
    changes: [
      { icon: '💌', text: 'Added floating love messages from Grampy during gameplay' },
      { icon: '👦👧', text: 'Personalized messages for Mason and Ella-Grace' },
      { icon: '🐶', text: 'Messages from Copper, Penny, Lulu, Luna & Stella' },
      { icon: '🎈', text: 'Floating hearts and balloons during play' },
      { icon: '🃏', text: 'Added Color Match memory card game' },
      { icon: '🧩', text: 'Added Slide Puzzle with custom image uploads' },
      { icon: '👶', text: 'Grandkid selector with age-filtered games' },
      { icon: '🏆', text: 'Score tracking and favorites' },
      { icon: '🌙', text: 'Dark mode support' },
      { icon: '📋', text: 'Version number and changelog page' },
    ],
  },
];

export default function ChangelogPage() {
  return (
    <PageContainer title="Changelog" subtitle={`Current version: v${APP_VERSION}`}>
      <Box sx={{ maxWidth: 640, mx: 'auto' }}>
        {changelog.map((entry) => (
          <Box
            key={entry.version}
            sx={{
              mb: 4,
              p: 3,
              borderRadius: 3,
              background: (theme) =>
                theme.palette.mode === 'dark'
                  ? 'rgba(255,255,255,0.04)'
                  : 'rgba(0,0,0,0.02)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5, flexWrap: 'wrap' }}>
              <Chip
                label={`v${entry.version}`}
                size="small"
                color={entry.version === APP_VERSION ? 'primary' : 'default'}
                sx={{ fontWeight: 700 }}
              />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {entry.title}
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ ml: 'auto' }}>
                {entry.date}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {entry.changes.map((change, i) => (
                <Box key={i} sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                  <Box sx={{ fontSize: '0.9rem', flexShrink: 0, width: 24, textAlign: 'center' }}>
                    {change.icon}
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {change.text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </PageContainer>
  );
}
