import type { PostType } from '../types'

export interface TagGroup {
  id: string
  label: string
}

export interface TopicTag {
  id: string
  groupId: string
  label: string
  keywords: readonly string[]
}

export const TAG_GROUPS: readonly TagGroup[] = [
  { id: 'tools-yard', label: 'Tools & Yard' },
  { id: 'kitchen-food', label: 'Kitchen & Food' },
  { id: 'crafts-sewing', label: 'Crafts & Sewing' },
  { id: 'computers-tech', label: 'Computers & Tech' },
  { id: 'home-moving', label: 'Home & Moving' },
  { id: 'daily-help', label: 'Daily Help & Rides' },
  { id: 'bikes-outdoors', label: 'Bikes & Outdoors' },
  { id: 'books-learning', label: 'Books, Music & Learning' },
] as const

export const TOPIC_TAGS: readonly TopicTag[] = [
  // 1. Tools & Yard (6)
  {
    id: 'power-tools',
    groupId: 'tools-yard',
    label: 'Power tools',
    keywords: [
      'drill', 'saw', 'chainsaw', 'chainsaws', 'tablesaw', 'handsaw', 'sawzall', 'jigsaw',
      'sander', 'grinder', 'wood router', 'impact', 'cordless', 'pressure washer',
      'nail gun', 'compressor', 'heat gun', 'dremel', 'soldering',
      'power tool', 'power tools', 'drill bit', 'drill bits',
    ],
  },
  {
    id: 'hand-tools',
    groupId: 'tools-yard',
    label: 'Hand tools',
    keywords: [
      'hand tool', 'hand tools', 'wrench', 'ratchet', 'hammer', 'mallet', 'screwdriver', 'pliers',
      'socket', 'tape measure', 'stud finder', 'level', 'clamp', 'toolbox', 'allen',
      'chisel', 'crowbar', 'pry bar', 'bolt cutters', 'staple gun', 'multimeter',
    ],
  },
  {
    id: 'ladders-painting',
    groupId: 'tools-yard',
    label: 'Ladders & painting',
    keywords: ['ladder', 'step stool', 'paint', 'roller', 'brush', 'drop cloth', 'caulk', 'spackle'],
  },
  {
    id: 'garden-tools',
    groupId: 'tools-yard',
    label: 'Garden tools',
    keywords: ['pruning', 'shears', 'loppers', 'rake', 'shovel', 'trowel', 'wheelbarrow', 'hose', 'sprinkler', 'garden tool', 'garden tools'],
  },
  {
    id: 'lawn-tree',
    groupId: 'tools-yard',
    label: 'Lawn & tree care',
    keywords: ['mower', 'lawn', 'trimmer', 'edger', 'leaf blower', 'blower', 'hedge', 'weed', 'weeding', 'mulch', 'compost', 'tree', 'branch', 'branches', 'leaf', 'leaves'],
  },
  {
    id: 'plants-seeds',
    groupId: 'tools-yard',
    label: 'Plants & seeds',
    keywords: ['plant', 'plants', 'seed', 'seeds', 'seedling', 'seedlings', 'succulent', 'cutting', 'cuttings', 'potting', 'soil', 'herb', 'herbs', 'flowers'],
  },

  // 2. Kitchen & Food (6)
  {
    id: 'garden-produce',
    groupId: 'kitchen-food',
    label: 'Garden fruit & veggies',
    keywords: ['lemon', 'lemons', 'orange', 'oranges', 'citrus', 'fig', 'figs', 'tomato', 'tomatoes', 'zucchini', 'apples', 'fruit', 'veggies', 'vegetables', 'produce', 'avocado'],
  },
  {
    id: 'sourdough-baking',
    groupId: 'kitchen-food',
    label: 'Sourdough & baking',
    keywords: ['sourdough', 'starter', 'bread', 'bake', 'baking', 'cake', 'pie', 'cookies', 'flour', 'yeast', 'pastry'],
  },
  {
    id: 'kitchen-appliances',
    groupId: 'kitchen-food',
    label: 'Kitchen appliances',
    keywords: ['blender', 'mixer', 'kitchenaid', 'dehydrator', 'instant pot', 'slow cooker', 'crockpot', 'food processor', 'waffle', 'toaster', 'pan', 'pot'],
  },
  {
    id: 'jars-containers',
    groupId: 'kitchen-food',
    label: 'Jars & containers',
    keywords: ['jar', 'jars', 'mason', 'canning', 'tupperware', 'container', 'containers', 'bottle', 'bottles'],
  },
  {
    id: 'meals-cooking',
    groupId: 'kitchen-food',
    label: 'Meals & cooking help',
    keywords: ['meal', 'meals', 'soup', 'dinner', 'cook', 'cooking', 'recipe', 'jam', 'ferment', 'pickling'],
  },
  {
    id: 'groceries-pantry',
    groupId: 'kitchen-food',
    label: 'Groceries & pantry',
    keywords: ['pantry', 'unopened', 'tea', 'coffee', 'rice', 'pasta', 'cans', 'spices', 'food'],
  },

  // 3. Crafts & Sewing (6)
  {
    id: 'sewing-mending',
    groupId: 'crafts-sewing',
    label: 'Sewing & mending',
    keywords: ['sewing', 'sew', 'hem', 'hemming', 'stitch', 'mend', 'mending', 'zipper', 'button', 'buttons', 'alterations', 'sewing machine'],
  },
  {
    id: 'crochet-knitting',
    groupId: 'crafts-sewing',
    label: 'Crochet & knitting',
    keywords: ['crochet', 'crocheting', 'knit', 'knitting', 'yarn', 'needles', 'hook', 'scarf', 'blanket', 'afghan'],
  },
  {
    id: 'quilting-fabric',
    groupId: 'crafts-sewing',
    label: 'Quilting & fabric',
    keywords: ['quilt', 'quilting', 'fabric', 'cloth', 'cotton', 'embroidery', 'cross stitch', 'thread'],
  },
  {
    id: 'woodworking',
    groupId: 'crafts-sewing',
    label: 'Woodworking',
    keywords: ['wood', 'woodworking', 'lumber', 'plywood', 'carpentry', 'cabinet', 'carving'],
  },
  {
    id: 'art-painting',
    groupId: 'crafts-sewing',
    label: 'Art & painting',
    keywords: ['watercolor', 'acrylic', 'canvas', 'sketch', 'drawing', 'easel', 'art', 'pottery', 'clay'],
  },
  {
    id: 'craft-supplies',
    groupId: 'crafts-sewing',
    label: 'Craft supplies',
    keywords: ['craft', 'crafts', 'glue gun', 'beads', 'ribbon', 'scrapbook', 'origami', 'scissors'],
  },

  // 4. Computers & Tech (6)
  {
    id: 'malware-removal',
    groupId: 'computers-tech',
    label: 'Computer help & safety',
    keywords: [
      'computer', 'computers', 'laptop', 'laptops', 'desktop', 'pc', 'mac', 'macbook', 'chromebook', 'windows',
      'wipe', 'erase', 'factory reset', 'reinstall', 'hard drive', 'ssd', 'tech help',
      'malware', 'virus', 'antivirus', 'spyware', 'adware', 'popup', 'popups', 'pop-up', 'hacked', 'infected',
    ],
  },
  {
    id: 'wifi-internet',
    groupId: 'computers-tech',
    label: 'Wi-Fi & internet',
    keywords: ['wifi', 'wi-fi', 'router', 'modem', 'internet', 'network', 'ethernet', 'connection', 'bluetooth'],
  },
  {
    id: 'printer-scanner',
    groupId: 'computers-tech',
    label: 'Printer & scanner help',
    keywords: ['printer', 'print', 'printing', 'scanner', 'scan', 'ink', 'toner', 'paper jam'],
  },
  {
    id: 'phone-tablet',
    groupId: 'computers-tech',
    label: 'Phone & tablet basics',
    keywords: ['iphone', 'android', 'ipad', 'tablet', 'smartphone', 'phone', 'cellphone', 'zoom', 'facetime', 'photos', 'backup'],
  },
  {
    id: 'email-scams',
    groupId: 'computers-tech',
    label: 'Email & scam checks',
    keywords: ['email', 'gmail', 'scam', 'phishing', 'spam', 'suspicious text', 'password', 'two-factor', 'privacy'],
  },
  {
    id: 'tv-smart-home',
    groupId: 'computers-tech',
    label: 'TV & smart home',
    keywords: ['tv', 'television', 'remote', 'roku', 'cable', 'streaming', 'thermostat', 'doorbell', 'speaker', 'hdmi', 'chromecast'],
  },

  // 5. Home & Moving (6)
  {
    id: 'carrying-lifting',
    groupId: 'home-moving',
    label: 'Carrying & lifting',
    keywords: ['carry', 'lift', 'lifting', 'heavy', 'upstairs', 'downstairs', 'move', 'moving', 'haul', 'truck', 'dolly'],
  },
  {
    id: 'furniture-lamps',
    groupId: 'home-moving',
    label: 'Furniture & lamps',
    keywords: ['shelf', 'bookshelf', 'couch', 'sofa', 'dresser', 'chair', 'table', 'desk', 'lamp', 'bed', 'mattress', 'furniture'],
  },
  {
    id: 'moving-boxes',
    groupId: 'home-moving',
    label: 'Moving boxes',
    keywords: ['box', 'boxes', 'cardboard', 'packing', 'bubble wrap', 'packing tape', 'bins'],
  },
  {
    id: 'simple-repairs',
    groupId: 'home-moving',
    label: 'Simple home repairs',
    keywords: ['repair', 'fix', 'leaky', 'faucet', 'hinge', 'door', 'screen', 'lightbulb', 'shelf bracket', 'mount', 'hanging'],
  },
  {
    id: 'cleaning-vacuum',
    groupId: 'home-moving',
    label: 'Cleaning & vacuuming',
    keywords: ['vacuum', 'carpet cleaner', 'steam cleaner', 'steamer', 'mop', 'iron', 'cleaning'],
  },
  {
    id: 'furniture-assembly',
    groupId: 'home-moving',
    label: 'Furniture assembly',
    keywords: ['assemble', 'assembly', 'ikea', 'put together', 'build desk', 'flatpack'],
  },

  // 6. Daily Help & Rides (6)
  {
    id: 'rides-appointments',
    groupId: 'daily-help',
    label: 'Rides to appointments',
    keywords: ['ride', 'rides', 'drive', 'doctor', 'appointment', 'clinic', 'airport', 'carpool'],
  },
  {
    id: 'errands-pharmacy',
    groupId: 'daily-help',
    label: 'Errands & pharmacy pickup',
    keywords: ['errand', 'errands', 'pharmacy', 'prescription', 'groceries', 'store', 'post office', 'drop off'],
  },
  {
    id: 'pet-care',
    groupId: 'daily-help',
    label: 'Pet sitting & dog walking',
    keywords: ['dog', 'cat', 'pet', 'pets', 'dog walk', 'dog walking', 'pet sitting', 'cat sitting', 'leash', 'crate'],
  },
  {
    id: 'plant-mail-check',
    groupId: 'daily-help',
    label: 'Plant watering & mail check',
    keywords: ['water plants', 'watering', 'mail', 'packages', 'vacation', 'out of town', 'house check'],
  },
  {
    id: 'yard-weather-help',
    groupId: 'daily-help',
    label: 'Yard & trash help',
    keywords: ['trash', 'bins', 'curb', 'gutter', 'gutters', 'storm', 'cleanup', 'snow', 'raking'],
  },
  {
    id: 'companionship-tea',
    groupId: 'daily-help',
    label: 'Visit & conversation',
    keywords: ['visit', 'chat', 'conversation', 'coffee', 'walk together', 'company', 'check in'],
  },

  // 7. Bikes & Outdoors (6)
  {
    id: 'bike-repair',
    groupId: 'bikes-outdoors',
    label: 'Bike repair & tune-up',
    keywords: ['tune-up', 'tune up', 'brake', 'brakes', 'chain', 'derailleur', 'flat tire', 'bike pump', 'bike repair'],
  },
  {
    id: 'bikes-scooters',
    groupId: 'bikes-outdoors',
    label: 'Bikes & scooters',
    keywords: ['bike', 'bicycle', 'scooter', 'helmet', 'bike rack', 'tricycle', 'stroller'],
  },
  {
    id: 'camping-tents',
    groupId: 'bikes-outdoors',
    label: 'Camping & tents',
    keywords: ['camp', 'camping', 'tent', 'sleeping bag', 'lantern', 'camp stove', 'hammock'],
  },
  {
    id: 'coolers-chairs',
    groupId: 'bikes-outdoors',
    label: 'Coolers & folding chairs',
    keywords: ['cooler', 'ice chest', 'folding chair', 'folding table', 'canopy', 'umbrella', 'picnic'],
  },
  {
    id: 'walking-hiking',
    groupId: 'bikes-outdoors',
    label: 'Walking & hiking gear',
    keywords: ['hike', 'hiking', 'poles', 'backpack', 'kayak', 'paddle', 'binoculars'],
  },
  {
    id: 'games-puzzles',
    groupId: 'bikes-outdoors',
    label: 'Games & puzzles',
    keywords: ['puzzle', 'puzzles', 'board game', 'board games', 'chess', 'cards', 'mahjong', 'game', 'games'],
  },

  // 8. Books, Music & Learning (6)
  {
    id: 'books-magazines',
    groupId: 'books-learning',
    label: 'Books & magazines',
    keywords: ['book', 'books', 'novel', 'cookbook', 'magazine', 'magazines', 'audiobook', 'large print'],
  },
  {
    id: 'music-lessons',
    groupId: 'books-learning',
    label: 'Music lessons',
    keywords: ['guitar', 'piano', 'ukulele', 'violin', 'music', 'singing', 'instrument', 'chords'],
  },
  {
    id: 'language-practice',
    groupId: 'books-learning',
    label: 'Language practice',
    keywords: ['spanish', 'mandarin', 'french', 'english', 'language', 'translate', 'translation', 'esl'],
  },
  {
    id: 'reading-forms',
    groupId: 'books-learning',
    label: 'Reading & form help',
    keywords: ['form', 'forms', 'paperwork', 'letter', 'document', 'documents', 'resume', 'application', 'tax'],
  },
  {
    id: 'kids-baby',
    groupId: 'books-learning',
    label: 'Kids & baby items',
    keywords: ['baby', 'toddler', 'kids', 'kid', 'toy', 'toys', 'crib', 'high chair', 'car seat', 'clothes'],
  },
  {
    id: 'tutorials-classes',
    groupId: 'books-learning',
    label: 'Tutorials & lessons',
    keywords: ['tutorial', 'tutorials', 'teach', 'teaching', 'learn', 'learning', 'lesson', 'lessons', 'class', 'workshop', 'beginners', 'basics', 'how to'],
  },
] as const

const TAG_BY_ID = new Map(TOPIC_TAGS.map((t) => [t.id, t]))
const GROUP_BY_ID = new Map(TAG_GROUPS.map((g) => [g.id, g]))

export function isValidTagId(id: string): boolean {
  return TAG_BY_ID.has(id)
}

export function getTagLabel(id: string): string {
  return TAG_BY_ID.get(id)?.label ?? id
}

export function getTagGroupId(tagId: string): string | null {
  return TAG_BY_ID.get(tagId)?.groupId ?? null
}

export function getGroupLabel(groupId: string): string {
  return GROUP_BY_ID.get(groupId)?.label ?? groupId
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Infers up to 2 specific topic tags from post title and details.
 */
export function inferTopicTags(
  title: string,
  description: string,
  _type?: PostType,
): string[] {
  const titleLower = title.toLowerCase()
  const bodyLower = description.toLowerCase()

  const scores: Array<{ id: string; score: number }> = []

  for (const tag of TOPIC_TAGS) {
    let score = 0
    for (const kw of tag.keywords) {
      const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i')
      if (re.test(titleLower)) {
        score += 3
      } else if (re.test(bodyLower)) {
        score += 1
      }
    }
    if (score > 0) {
      scores.push({ id: tag.id, score })
    }
  }

  scores.sort((a, b) => b.score - a.score)
  return scores.slice(0, 2).map((s) => s.id)
}
