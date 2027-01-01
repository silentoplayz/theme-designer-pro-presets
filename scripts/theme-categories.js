/**
 * The gallery's categories, and which theme or animation is in which
 *
 * Every theme is in exactly one, by its file name without `.json`. A new theme
 * goes into this list too: validate.js reminds you, and until then the gallery
 * shows it under "All" alone.
 */

const CATEGORIES = {
  // Little or nothing moves, and the colors come first
  Calm: `amethyst chalk emerald frosted_glass gemstone_glow ledger obsidian rose_pine ruby sapphire stoneware
    window_light`,
  // A place or a landscape to look at
  Scenic: `bioluminescence blue_lightning chongqing_fog_city four_seasons_desynced koi_pond lantern_festival
    lighthouse lumina_aurora midsummer new_years_eve night_train parallax_vista salt_flat terraces`,
  // Scenes in pixel art, which react to the AI
  'Pixel Art': `alchemists_tower balloon_morning corner_bookshop dinosaur_dawn glasshouse island_terrace jungle_temple
    low_orbit noodle_bar observatory pier_carnival sky_harbor the_descent`,
  // Scenes that are painted, printed, folded, stitched or laid in stone, which react to the AI
  Illustrated: `blue_tiles event_horizon grand_deco ink_dragon mushroom_hollow neon_motel northern_cabin octopus_mosaic
    paper_forest peacock_glass robot_workshop savanna silk_garden sun_and_moon
    toy_railway woodblock_bay`,
  // Thick paint that moves, which reacts to the AI
  'Oil Paintings': `bright_idea coast_village evening_desk hay_meadow home_server honeycomb lake_house lake_reader
    lemon_crate lighthouse_point mill_on_the_hill old_workshop open_air red_balloon robins_song
    stone_farmhouse sunflower_field the_old_library`,
  // Pictures drawn in characters
  ASCII: `ascii_big_fish ascii_cloud_drift ascii_dragon ascii_fireflies ascii_hallows_eve ascii_honu_lagoon
    ascii_jellyfish ascii_koi_pond ascii_moonlit ascii_murmuration ascii_paper_boats ascii_reef ascii_revelation
    ascii_snow_village ascii_specter ascii_starry_night ascii_tree_of_life ascii_wallpapers_alpine_dawn
    ascii_wallpapers_aurora ascii_wallpapers_autumn_leaves ascii_wallpapers_bamboo_grove ascii_wallpapers_cloud_drift
    ascii_wallpapers_digital_rain ascii_wallpapers_ember_dunes ascii_wallpapers_fireflies ascii_wallpapers_honu_lagoon
    ascii_wallpapers_jellyfish ascii_wallpapers_koi_pond ascii_wallpapers_lava_lamp ascii_wallpapers_moonlit
    ascii_wallpapers_morning_tide ascii_wallpapers_night_rain ascii_wallpapers_paper_boats
    ascii_wallpapers_retro_sunset ascii_wallpapers_sakura ascii_wallpapers_sky_lanterns ascii_wallpapers_snowfall
    ascii_wallpapers_spiral_galaxy ascii_wallpapers_windy_meadow ascii_wonderland_syndrome`,
  // Old computers, consoles and neon
  Retro: `amber_command_1979 apollo_analogue_futurism entropy_data_storm matrix_rain neo_tactical_archive_01
    sunroom_76 synthwave_1984 the_cyanotype windows_hotdog_stand`,
  // Shapes, light and color that move
  Abstract: `aether_nebula_flow astral_projection bio_digital_synthesis iridescent_liquid_glass
    kinetic_thermal_plasma_core molten_forge pink_hues project_singularity solar_flare sovereign
    toxic_nebula_smog_core`,
};

// The same for the Canvas FX scripts, but for the ones drawn in characters: their names begin with ascii_
const FX_CATEGORIES = {
  // Plants, animals, weather and water
  Nature: `butterfly_garden context_mushroom_farm deep_ocean ember_dream falling_leaves firefly_meadow koi_pond_webgl
    lantern_festival ocean_waves parallax_vista_webgl sandstorm snow_globe thunderhead_webgl thunderstorm
    voxel_coaster_webgl word_rain`,
  // Whole pictures with a life of their own, each made for the theme of the same name
  Scenes: `alchemists_tower balloon_morning blue_tiles bright_idea_webgl coast_village_webgl corner_bookshop
    dinosaur_dawn evening_desk_webgl event_horizon_webgl glasshouse grand_deco hay_meadow_webgl
    home_server_webgl honeycomb_webgl ink_dragon island_terrace jungle_temple lake_house_webgl
    lake_reader_webgl lemon_crate_webgl lighthouse_point_webgl low_orbit mill_on_the_hill_webgl
    mushroom_hollow neon_motel noodle_bar northern_cabin observatory octopus_mosaic_webgl
    old_workshop_webgl open_air_webgl paper_forest peacock_glass pier_carnival red_balloon_webgl
    robins_song_webgl robot_workshop savanna silk_garden sky_harbor stone_farmhouse_webgl sun_and_moon
    sunflower_field_webgl the_descent the_old_library_webgl toy_railway woodblock_bay`,
  // The sky, the planets and the stars
  Space: `aurora_borealis celestial_orrery constellation_map living_sky nebula_webgl retro_sun solar_tide_webgl
    terminator_webgl total_eclipse_webgl`,
  ASCII: '',
  // Data, grids and cities
  Tech: `chongqing_fog_city_webgl circuit_board context_reactor_webgl data_stream diagnostic_hud glitch_grid matrix_rain
    neural_network tactical_liquid_grid the_genesis_lattice topographic_map`,
  // Shapes, light and color
  Abstract: `aetheric_flow bubble_pop cell_division fluid_ribbons ink_bloom iridescent_liquid_glass_webgl lava_lamp
    liquid_chrome_webgl molten_forge_webgl new_years_eve plasma_flow_webgpu rose_window_webgl tap_fireworks voronoi_prism_webgl`,
};

const LISTS = Object.entries(CATEGORIES).map(([name, files]) => [name, files.split(/\s+/)]);

/** The category of a theme's file, or null */
function categoryOf(file) {
  const stem = file.replace(/\.json$/, '');
  return (LISTS.find(([, files]) => files.includes(stem)) || [null])[0];
}

const FX_LISTS = Object.entries(FX_CATEGORIES).map(([name, files]) => [name, files.split(/\s+/)]);

/** The category of an animation's file, or null */
function fxCategoryOf(file) {
  const stem = file.replace(/\.js$/, '');
  return stem.startsWith('ascii_') ? 'ASCII' : (FX_LISTS.find(([, files]) => files.includes(stem)) || [null])[0];
}

module.exports = { LISTS, categoryOf, FX_LISTS, fxCategoryOf };
