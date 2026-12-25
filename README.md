# MUSEUM GAME — Phase 1: Game Concept and Planning

## 1. Game Title
**MUSEUM GAME**

## 2. Genre
**Simulation (Management & Tycoon Simulation)**
A real-time, grid-based management simulation where the player acts as the curator and operations director of a growing museum.

## 3. Core Mechanic: Museum Manager
The player manages the museum's layout, finances, and operations:
- **Curate Exhibits:** Place exhibits (Dinosaur Fossil, Ancient Vase, Renaissance Painting, Egyptian Sarcophagus, Space Capsule) on the museum floor to attract and entertain visitors.
- **Build Amenities:** Add Benches (restore visitor energy), Restrooms (relieve visitor needs), Info Kiosks (boost exhibit appreciation), and Gift Shops (generate extra revenue).
- **Hire Staff:** Hire Janitors (clean litter), Security Guards (prevent/stop vandalism & theft), and Tour Guides (boost nearby visitor satisfaction).
- **Set Ticket Price:** Balance affordability (higher satisfaction) against revenue (funding new exhibits and staff).

## 4. Objective: Maximize Visitor Satisfaction
- Every visitor enters with expectations based on ticket price and museum reputation.
- Visitors wander the museum, view exhibits, and experience needs (Energy, Comfort, Cleanliness).
- **Visitor Satisfaction (0–100%)** is the primary win metric, calculated from exhibit variety, cleanliness, seating/amenities, staff presence, and fair ticket pricing.

## 5. Two Playable Levels
1. **Level 1: The Local History Wing**
   - **Grid:** 10 × 7 tiles | **Starting Budget:** \$1,500
   - **Goal:** Reach **75% Visitor Satisfaction** and serve **15 Visitors** before the day ends.
   - **Focus:** Learning exhibit placement, basic amenities, and ticket pricing.
2. **Level 2: The Grand National Museum**
   - **Grid:** 12 × 8 tiles | **Starting Budget:** \$2,200
   - **Goal:** Reach **85% Visitor Satisfaction** and serve **30 Visitors** before the day ends.
   - **Focus:** Managing higher foot traffic, litter, security, and multi-wing layouts.

---

# Phase 2 — Game Environment Design

## 1. 2D Museum Environment
- **Visual Theme:** Warm classical-meets-modern gallery aesthetic with a deep architectural backdrop, polished marble/parquet floors, stone perimeter & partition walls, and spotlighted display pedestals.
- **Tile Types:**
  - `wall`: Structural museum walls with trim/molding (non-walkable, non-buildable).
  - `floor`: Polished gallery floor tiles for visitor movement, amenities, and staff.
  - `display`: Designated velvet-spotlight display areas that grant a **+25% appeal bonus** to exhibits placed on them.
  - `entrance`: Main museum double-door entry where visitors arrive.

## 2. Planned Level Layouts
- **Level 1: The Local History Wing (10 × 7)**
  - **West Lobby:** Entrance & ticket/info zone.
  - **Central History Gallery:** 4 spotlighted display areas for core exhibits.
  - **East Amenity Alcove:** Space for benches, restroom, and gift shop.
- **Level 2: The Grand National Museum (12 × 8)**
  - **Grand Atrium:** Central entrance hall with dividing partition walls.
  - **North Wing (Fossil & Ancient Hall):** 4 display pedestals.
  - **South Wing (Fine Art & Space Hall):** 4 display pedestals.
  - **East Service & Shop Wing:** High-traffic amenity and staff zone.
