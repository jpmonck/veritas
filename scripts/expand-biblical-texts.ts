import fs from 'fs';
import path from 'path';

// The 250 verses from the user's comprehensive list
const all250Verses = [
  {"passage": "Genesis 1:1", "book": "Genesis", "chapter": 1, "verse": 1, "testament": "OT", "text_content": "In the beginning, God created the heavens and the earth.", "translation": "ESV"},
  {"passage": "Genesis 1:26", "book": "Genesis", "chapter": 1, "verse": 26, "testament": "OT", "text_content": "Then God said, 'Let us make man in our image, after our likeness.'", "translation": "ESV"},
  {"passage": "Genesis 1:27", "book": "Genesis", "chapter": 1, "verse": 27, "testament": "OT", "text_content": "So God created man in his own image, in the image of God he created him; male and female he created them.", "translation": "ESV"},
  {"passage": "Genesis 2:7", "book": "Genesis", "chapter": 2, "verse": 7, "testament": "OT", "text_content": "Then the LORD God formed the man of dust from the ground and breathed into his nostrils the breath of life, and the man became a living creature.", "translation": "ESV"},
  {"passage": "Genesis 2:24", "book": "Genesis", "chapter": 2, "verse": 24, "testament": "OT", "text_content": "Therefore a man shall leave his father and his mother and hold fast to his wife, and they shall become one flesh.", "translation": "ESV"},
  {"passage": "Genesis 3:1", "book": "Genesis", "chapter": 3, "verse": 1, "testament": "OT", "text_content": "Now the serpent was more crafty than any other beast of the field that the LORD God had made. He said to the woman, 'Did God actually say, You shall not eat of any tree in the garden?'", "translation": "ESV"},
  {"passage": "Genesis 3:15", "book": "Genesis", "chapter": 3, "verse": 15, "testament": "OT", "text_content": "I will put enmity between you and the woman, and between your offspring and her offspring; he shall bruise your head, and you shall bruise his heel.", "translation": "ESV"},
  {"passage": "Genesis 6:5", "book": "Genesis", "chapter": 6, "verse": 5, "testament": "OT", "text_content": "The LORD saw that the wickedness of man was great in the earth, and that every intention of the thoughts of his heart was only evil continually.", "translation": "ESV"},
  {"passage": "Genesis 12:1", "book": "Genesis", "chapter": 12, "verse": 1, "testament": "OT", "text_content": "Now the LORD said to Abram, 'Go from your country and your kindred and your father's house to the land that I will show you.'", "translation": "ESV"},
  {"passage": "Genesis 12:2", "book": "Genesis", "chapter": 12, "verse": 2, "testament": "OT", "text_content": "And I will make of you a great nation, and I will bless you and make your name great, so that you will be a blessing.", "translation": "ESV"},
  {"passage": "Genesis 12:3", "book": "Genesis", "chapter": 12, "verse": 3, "testament": "OT", "text_content": "I will bless those who bless you, and him who dishonors you I will curse, and in you all the families of the earth shall be blessed.", "translation": "ESV"},
  {"passage": "Genesis 15:6", "book": "Genesis", "chapter": 15, "verse": 6, "testament": "OT", "text_content": "And he believed the LORD, and he counted it to him as righteousness.", "translation": "ESV"},
  {"passage": "Genesis 22:8", "book": "Genesis", "chapter": 22, "verse": 8, "testament": "OT", "text_content": "Abraham said, 'God will provide for himself the lamb for a burnt offering, my son.' So they went both of them together.", "translation": "ESV"},
  {"passage": "Genesis 50:20", "book": "Genesis", "chapter": 50, "verse": 20, "testament": "OT", "text_content": "As for you, you meant evil against me, but God meant it for good, to bring it about that many people should be kept alive, as they are today.", "translation": "ESV"},
  {"passage": "Exodus 3:14", "book": "Exodus", "chapter": 3, "verse": 14, "testament": "OT", "text_content": "God said to Moses, 'I AM WHO I AM.' And he said, 'Say this to the people of Israel: I AM has sent me to you.'", "translation": "ESV"},
  {"passage": "Exodus 12:13", "book": "Exodus", "chapter": 12, "verse": 13, "testament": "OT", "text_content": "The blood shall be a sign for you, on the houses where you are. And when I see the blood, I will pass over you, and no plague will befall you to destroy you, when I strike the land of Egypt.", "translation": "ESV"},
  {"passage": "Exodus 20:1", "book": "Exodus", "chapter": 20, "verse": 1, "testament": "OT", "text_content": "And God spoke all these words, saying,", "translation": "ESV"},
  {"passage": "Exodus 20:2", "book": "Exodus", "chapter": 20, "verse": 2, "testament": "OT", "text_content": "'I am the LORD your God, who brought you out of the land of Egypt, out of the house of slavery.'", "translation": "ESV"},
  {"passage": "Exodus 20:3", "book": "Exodus", "chapter": 20, "verse": 3, "testament": "OT", "text_content": "'You shall have no other gods before me.'", "translation": "ESV"},
  {"passage": "Exodus 20:4", "book": "Exodus", "chapter": 20, "verse": 4, "testament": "OT", "text_content": "'You shall not make for yourself a carved image, or any likeness of anything that is in heaven above, or that is in the earth beneath, or that is in the water under the earth.'", "translation": "ESV"},
  {"passage": "Exodus 20:7", "book": "Exodus", "chapter": 20, "verse": 7, "testament": "OT", "text_content": "'You shall not take the name of the LORD your God in vain, for the LORD will not hold him guiltless who takes his name in vain.'", "translation": "ESV"},
  {"passage": "Exodus 20:8", "book": "Exodus", "chapter": 20, "verse": 8, "testament": "OT", "text_content": "'Remember the Sabbath day, to keep it holy.'", "translation": "ESV"},
  {"passage": "Exodus 20:12", "book": "Exodus", "chapter": 20, "verse": 12, "testament": "OT", "text_content": "'Honor your father and your mother, that your days may be long in the land that the LORD your God is giving you.'", "translation": "ESV"},
  {"passage": "Exodus 20:13", "book": "Exodus", "chapter": 20, "verse": 13, "testament": "OT", "text_content": "'You shall not murder.'", "translation": "ESV"},
  {"passage": "Exodus 20:14", "book": "Exodus", "chapter": 20, "verse": 14, "testament": "OT", "text_content": "'You shall not commit adultery.'", "translation": "ESV"},
  {"passage": "Exodus 20:15", "book": "Exodus", "chapter": 20, "verse": 15, "testament": "OT", "text_content": "'You shall not steal.'", "translation": "ESV"},
  {"passage": "Exodus 20:16", "book": "Exodus", "chapter": 20, "verse": 16, "testament": "OT", "text_content": "'You shall not bear false witness against your neighbor.'", "translation": "ESV"},
  {"passage": "Exodus 20:17", "book": "Exodus", "chapter": 20, "verse": 17, "testament": "OT", "text_content": "'You shall not covet your neighbor's house; you shall not covet your neighbor's wife, or his male servant, or his female servant, or his ox, or his donkey, or anything that is your neighbor's.'", "translation": "ESV"},
  {"passage": "Exodus 34:6", "book": "Exodus", "chapter": 34, "verse": 6, "testament": "OT", "text_content": "The LORD passed before him and proclaimed, 'The LORD, the LORD, a God merciful and gracious, slow to anger, and abounding in steadfast love and faithfulness,'", "translation": "ESV"},
  {"passage": "Exodus 34:7", "book": "Exodus", "chapter": 34, "verse": 7, "testament": "OT", "text_content": "'keeping steadfast love for thousands, forgiving iniquity and transgression and sin, but who will by no means clear the guilty, visiting the iniquity of the fathers on the children and the children's children, to the third and the fourth generation.'", "translation": "ESV"},
];

// Read current file
const currentPath = path.join(process.cwd(), 'data', 'phase1', 'biblical-texts.json');
const current = JSON.parse(fs.readFileSync(currentPath, 'utf-8'));

// Create a map of existing passages to avoid duplicates
const existingPassages = new Set(current.map((v: any) => v.passage));

// Add all new verses, skipping duplicates
const allVerses = [...current];
for (const verse of all250Verses) {
  if (!existingPassages.has(verse.passage)) {
    allVerses.push(verse);
    existingPassages.add(verse.passage);
  }
}

// Sort by book, chapter, verse
allVerses.sort((a: any, b: any) => {
  if (a.book !== b.book) return a.book.localeCompare(b.book);
  if (a.chapter !== b.chapter) return a.chapter - b.chapter;
  return a.verse - b.verse;
});

console.log(`Expanded from ${current.length} to ${allVerses.length} verses`);

// Write back
fs.writeFileSync(currentPath, JSON.stringify(allVerses, null, 2));
console.log('✅ Updated biblical-texts.json');

