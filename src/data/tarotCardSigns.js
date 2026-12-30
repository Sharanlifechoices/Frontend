// What the hands sign for the first sentence of each card's meaning in the free tarot game: name|upright|reversed.
// Only whole signs the tool really has (HELLO, YOU, KNOW, GOOD ...), chosen by hand so they never say the opposite of
// the words beside them. Empty = no sign fits, so the written words carry it. Checked against vh.js / CARDS.
const LIST = `
The Fool|welcome|think more
The Magician|you know work good|
The High Priestess|you know|you no see
The Empress|good more|you help everyone
The Emperor|you work|
The Hierophant|learn|
The Lovers|love think|love bad
The Chariot|you good work|you stop think
Strength|you good more|
The Hermit|stop think|
Wheel of Fortune||again
Justice|good|bad
The Hanged Man|stop|you stop
Death|finish welcome|no finish
Temperance|good|bad
The Devil|bad stop you|you good
The Tower|bad|
The Star|good again|sorry
The Moon|think see no|see know
The Sun|happy good|sorry
Judgement|welcome|
The World|finish|no finish
Ace of Wands|good|stop
Two of Wands|you think|
Three of Wands|you work good|
Four of Wands|happy|sorry
Five of Wands|bad|stop
Six of Wands|you good|
Seven of Wands|you know|
Eight of Wands||stop
Nine of Wands|good|you stop
Ten of Wands|you stop more|you stop
Page of Wands|think welcome|think no work
Knight of Wands|work love|you no think
Queen of Wands|you happy good|
King of Wands|you good|bad
Ace of Cups|you love|love stop
Two of Cups|love good|love bad
Three of Cups|happy friends|friends bad
Four of Cups|you no see|you see good
Five of Cups|sorry|you good
Six of Cups|good nice|
Seven of Cups|think more|you see know
Eight of Cups|finish|you know stop
Nine of Cups|you want good|
Ten of Cups|love happy everyone|sorry
Page of Cups|nice welcome|
Knight of Cups|love welcome|
Queen of Cups|love help|you stop
King of Cups|good|
Ace of Swords|you see know|
Two of Swords|think|
Three of Swords|sorry help|good again
Four of Swords|stop|please stop
Five of Swords|bad|sorry friends
Six of Swords|good|
Seven of Swords|think good|
Eight of Swords|you think stop|you see
Nine of Swords|you think bad|help
Ten of Swords|bad finish|you again
Page of Swords|want know more|
Knight of Swords|work nice|please stop
Queen of Swords|good know|
King of Swords|good|bad
Ace of Pentacles|good welcome|
Two of Pentacles|you more work good|
Three of Pentacles|you good work|work bad
Four of Pentacles|stop think|
Five of Pentacles|help see|good more
Six of Pentacles|help everyone|
Seven of Pentacles|you work more|
Eight of Pentacles|work learn again|
Nine of Pentacles|you work happy|
Ten of Pentacles|love good more|bad
Page of Pentacles|learn welcome|
Knight of Pentacles|work good|
Queen of Pentacles|help you everyone|you help everyone
King of Pentacles|think good|`
export const tarotCardSigns = Object.fromEntries(LIST.trim().split('\n').map((l) => {
  const [name, up, reversed] = l.split('|')
  return [name, { up, reversed }]
}))
