import type { Bit, CircuitSpec, GateId } from "@/lib/logic";

export const LESSON = {
  id: "logic-gates",
  title: "Logic gates",
  subtitle: "How a computer decides, one 1 or 0 at a time",
  skill: "Digital electronics",
};

/** A "write it" exercise: describe a situation, the learner types the boolean expression. */
export type Exercise = { prompt: string; answer: string };

export type GateChapter = {
  kind: "gate";
  id: string;
  title: string;
  gate: GateId;
  tagline: string;
  analogy: string;
  rule: string;
  expression: string;      // how the gate is written
  notes: string[];         // core notes
  deepNotes: string[];     // extra for full-depth readers
  laws: string[];
  mnemonic: string;
  realWorld: string;
  narration: string;       // core script, read aloud
  narrationDeep: string;   // extra script for full-depth listeners
  write?: Exercise;
};

export type CircuitGoal = { text: string; want: Record<string, Bit> };
export type CircuitDef = {
  id: string;
  title: string;
  blurb: string;
  spec: CircuitSpec;
  expressions: { label: string; expr: string }[];
  goals: CircuitGoal[];
};

export type CircuitChapter = {
  kind: "circuit";
  id: string;
  title: string;
  tagline: string;
  rule: string;
  notes: string[];
  deepNotes: string[];
  mnemonic: string;
  narration: string;
  narrationDeep: string;
  circuits: CircuitDef[];
};

export type Chapter = GateChapter | CircuitChapter;

export const CHAPTERS: Chapter[] = [
  {
    kind: "gate", id: "bits", title: "Bits and signals", gate: "BUF",
    tagline: "Everything a computer does starts as a switch that is either on or off.",
    analogy: "A light switch and a bulb. Switch up, bulb on. Switch down, bulb off.",
    rule: "A signal is either 1 (on, high) or 0 (off, low). A wire simply carries it.",
    expression: "Q = A",
    notes: [
      "A bit is the smallest piece of information: a 0 or a 1.",
      "Inside a chip, 1 is a high voltage and 0 is a low voltage.",
      "A logic gate takes one or more bits in and sends one bit out, following a fixed rule.",
      "A truth table lists every possible input and the output it causes.",
    ],
    deepNotes: [
      "With n inputs a truth table has 2 to the power n rows: 2 rows for one input, 4 for two, 8 for three.",
      "Real gates treat any voltage near the top of their range as 1 and near the bottom as 0, which is why digital circuits shrug off a little electrical noise.",
    ],
    laws: [],
    mnemonic: "One means on. Zero means off.",
    realWorld: "The power button on a computer is a switch that sends a 1 when it is pressed.",
    narration:
      "Welcome to logic gates. Every digital device, from a calculator to a phone, is built from tiny switches that are either on or off. We call on one, and off zero. A single wire carries one bit. A logic gate is a small circuit that takes bits in and decides which bit to send out, following a fixed rule. A table that lists every possible input and the output it gives is called a truth table. Over the next chapters you will meet six gates: NOT, AND, OR, X-OR, NAND, and NOR.",
    narrationDeep:
      "With one input, a truth table has two rows. With two inputs it has four. With three it has eight. The number doubles every time you add an input, so with n inputs there are two to the power n rows. Chips contain millions of gates, but each one is just a small table like this.",
  },
  {
    kind: "gate", id: "not", title: "NOT: the inverter", gate: "NOT",
    tagline: "Whatever comes in, the opposite comes out.",
    analogy: "A contrarian friend: say yes and they say no, say no and they say yes.",
    rule: "The output is 1 only when the input is 0.",
    expression: "Q = NOT A, also written ¬A or !A",
    notes: [
      "NOT has just one input.",
      "It flips 0 to 1 and 1 to 0.",
      "Two NOTs in a row cancel out: NOT NOT A is just A.",
    ],
    deepNotes: [
      "In a chip a NOT gate is called an inverter. It is the simplest gate there is, built from just two transistors.",
      "Engineers use inverters to turn a signal that means “on when low” into one that means “on when high”.",
    ],
    laws: ["NOT (NOT A) = A (double negation)", "A AND NOT A = 0", "A OR NOT A = 1"],
    mnemonic: "NOT flips it.",
    realWorld: "A door sensor sends 1 when the door is shut. A NOT after it gives 1 when the door is open, which can switch on a warning light.",
    narration:
      "The NOT gate has one input and one output, and it does the opposite. Put a one in, and a zero comes out. Put a zero in, and a one comes out. It is also called an inverter. Imagine a contrarian friend. Say yes, they say no. Say no, they say yes. The truth table has just two rows. When A is zero, the output is one. When A is one, the output is zero. Remember it like this: NOT flips it.",
    narrationDeep:
      "Two NOT gates in a row cancel each other out, because flipping twice puts you back where you started. Engineers use inverters to turn a signal that means on when low into one that means on when high. Inside a chip, an inverter is the simplest gate there is, built from just two transistors.",
    write: { prompt: "A bulb should be on when the switch S is off. Write the expression for the bulb.", answer: "NOT S" },
  },
  {
    kind: "gate", id: "and", title: "AND: all must be on", gate: "AND",
    tagline: "The output is on only when both inputs are on.",
    analogy: "Two switches in a row on one wire (in series): the bulb lights only if both are closed.",
    rule: "The output is 1 only when every input is 1.",
    expression: "Q = A AND B, also written A · B or A & B",
    notes: [
      "AND gives 1 only when A and B are both 1.",
      "A single 0 on any input forces the output to 0.",
      "Think of multiplication: 1 × 1 = 1, and anything × 0 = 0.",
    ],
    deepNotes: [
      "AND can have more than two inputs. A three-input AND needs all three to be 1.",
      "AND is used to mask bits: AND a bit with 0 and it is forced to 0, AND it with 1 and it passes through unchanged.",
    ],
    laws: ["A AND 0 = 0", "A AND 1 = A", "A AND A = A", "A AND B = B AND A (order does not matter)"],
    mnemonic: "AND needs all of them.",
    realWorld: "A microwave heats only if the door is closed AND the timer is running.",
    narration:
      "The AND gate has two inputs and gives a one only when both inputs are one. Picture two switches wired one after the other along a single wire. The bulb only lights if the first switch is closed and the second switch is closed. If either switch is open, the current stops, and the output is zero. The truth table has four rows. Only the last row, where A is one and B is one, gives an output of one. Remember it like this: AND needs all of them.",
    narrationDeep:
      "AND works like multiplication. One times one is one, and anything times zero is zero. Engineers use that to mask bits. AND a bit with zero and it is forced to zero. AND it with one and it passes through unchanged. A microwave is a nice example. It heats only when the door is closed AND the timer is running.",
    write: { prompt: "A microwave runs only when the door is closed (D) and the timer is running (T). Write the expression.", answer: "D AND T" },
  },
  {
    kind: "gate", id: "or", title: "OR: any will do", gate: "OR",
    tagline: "The output is on when at least one input is on.",
    analogy: "Two switches side by side (in parallel): closing either one lets the current through.",
    rule: "The output is 1 when at least one input is 1.",
    expression: "Q = A OR B, also written A + B or A | B",
    notes: [
      "OR gives 1 if A is 1, or B is 1, or both are 1.",
      "It gives 0 only when every input is 0.",
      "Think of addition where 1 + 1 is capped at 1.",
    ],
    deepNotes: [
      "OR is used to set bits: OR a bit with 1 and it becomes 1, OR it with 0 and it stays as it was.",
      "This is the inclusive OR, which also says yes when both inputs are 1. In everyday speech “tea or coffee” usually means one, not both. That meaning belongs to the next gate, XOR.",
    ],
    laws: ["A OR 1 = 1", "A OR 0 = A", "A OR A = A", "A OR B = B OR A"],
    mnemonic: "OR takes any.",
    realWorld: "A car's interior light comes on if the driver's door OR the passenger's door is open.",
    narration:
      "The OR gate gives a one when at least one input is one. Picture two switches side by side, each giving the current its own path to the bulb. Close either switch, or both, and the bulb lights. Only when both switches are open does the output stay at zero. In the truth table, the first row, zero and zero, gives zero. The other three rows all give one. Remember it like this: OR takes any.",
    narrationDeep:
      "This is the inclusive OR: it also says yes when both inputs are one. In everyday speech, when someone says tea or coffee, they usually mean one or the other, not both. That meaning belongs to the next gate, X-OR. OR can also set bits. OR a bit with one and it becomes one. OR it with zero and it stays as it was. A car's interior light uses an OR: it comes on if the driver's door OR the passenger's door is open.",
    write: { prompt: "A hallway light should come on if the motion sensor (M) or the manual switch (S) is on. Write the expression.", answer: "M OR S" },
  },
  {
    kind: "gate", id: "xor", title: "XOR: one or the other", gate: "XOR",
    tagline: "The output is on when the two inputs are different.",
    analogy: "A staircase light with a switch at each end: flipping either switch changes the light.",
    rule: "The output is 1 when the inputs are different.",
    expression: "Q = A XOR B, also written A ⊕ B or A ^ B",
    notes: [
      "XOR means exclusive OR: exactly one input must be 1.",
      "If both inputs are the same, the output is 0.",
      "It answers the question: are these two bits different?",
    ],
    deepNotes: [
      "XOR is the sum bit when you add two bits. 1 + 1 is 10 in binary, and the lowest digit is 0.",
      "XOR with 1 flips a bit, and XOR with 0 leaves it alone. Error checking and encryption both use this.",
      "Any bit XORed with itself is always 0.",
    ],
    laws: ["A XOR 0 = A", "A XOR 1 = NOT A", "A XOR A = 0", "A XOR B = (A OR B) AND NOT (A AND B)"],
    mnemonic: "XOR: different gives one.",
    realWorld: "A two-way staircase light: the light is on when exactly one of the two switches is up.",
    narration:
      "The X-OR gate, short for exclusive OR, gives a one when its two inputs are different. If one input is one and the other is zero, the output is one. If both inputs are the same, both zero or both one, the output is zero. Think of a staircase light with a switch at the top and another at the bottom. Flipping either switch changes the light. Remember it like this: different gives one.",
    narrationDeep:
      "X-OR is the heart of binary addition. Add one and one in binary and you get one-zero, so the lowest digit is zero. That lowest digit is exactly the X-OR of the two bits. X-OR also flips a bit when you X-OR it with one, and leaves it alone with zero. Because of that, X-OR appears in error checking and in encryption. And any bit X-ORed with itself is always zero.",
    write: { prompt: "A stair light L has a switch at each end, A and B. It is on when exactly one switch is up. Write the expression.", answer: "A XOR B" },
  },
  {
    kind: "gate", id: "nand", title: "NAND: not both", gate: "NAND",
    tagline: "AND with its answer flipped.",
    analogy: "An AND gate followed by a NOT. It only switches off when both inputs are on.",
    rule: "The output is 0 only when every input is 1.",
    expression: "Q = NOT (A AND B), written A NAND B",
    notes: [
      "NAND is AND with the output flipped.",
      "It gives 1 in every case except when both inputs are 1.",
      "NAND is universal: any other gate can be built from NAND gates alone.",
    ],
    deepNotes: [
      "NOT A is A NAND A: tie the two inputs together.",
      "A AND B is a NAND followed by that NAND-as-NOT.",
      "A OR B is (NOT A) NAND (NOT B). This is De Morgan's law.",
      "NAND is cheap to build from transistors, and flash memory is even named after it.",
    ],
    laws: ["A NAND A = NOT A", "A NAND 1 = NOT A", "A NAND 0 = 1", "NOT (A AND B) = (NOT A) OR (NOT B)  (De Morgan)"],
    mnemonic: "NAND: not both.",
    realWorld: "A two-hand safety control: the fault lamp stays on unless both hands are on both buttons.",
    narration:
      "NAND means NOT AND. It is an AND gate with its output flipped. So the output is zero only when both inputs are one, and one in every other case. Compare it with AND: where AND gave one, NAND gives zero, and the other way round. Remember it like this: NAND means not both.",
    narrationDeep:
      "NAND is called a universal gate, because you can build every other gate from NANDs alone. Join both inputs of a NAND together and you get a NOT. Follow a NAND with a NOT and you get an AND. Flip each input before a NAND and you get an OR, which is De Morgan's law in action. NAND gates are cheap to make, and flash memory is even named after them.",
    write: { prompt: "Write an expression that is 0 only when both A and B are 1, using AND and NOT.", answer: "NOT (A AND B)" },
  },
  {
    kind: "gate", id: "nor", title: "NOR: none on", gate: "NOR",
    tagline: "OR with its answer flipped.",
    analogy: "An all-clear light: it shines only when every sensor reads 0.",
    rule: "The output is 1 only when every input is 0.",
    expression: "Q = NOT (A OR B), written A NOR B",
    notes: [
      "NOR is OR with the output flipped.",
      "It gives 1 only when both inputs are 0.",
      "Like NAND, NOR is universal.",
    ],
    deepNotes: [
      "NOT A is A NOR A.",
      "A OR B is NOT (A NOR B).",
      "A AND B is (NOT A) NOR (NOT B): De Morgan's law again.",
      "The guidance computer that flew the Apollo missions was built almost entirely from NOR gates.",
    ],
    laws: ["A NOR A = NOT A", "A NOR 0 = NOT A", "A NOR 1 = 0", "NOT (A OR B) = (NOT A) AND (NOT B)  (De Morgan)"],
    mnemonic: "NOR: none on.",
    realWorld: "An all-clear light that comes on only when every alarm sensor reads 0.",
    narration:
      "NOR means NOT OR. It is an OR gate with its output flipped. The output is one only when both inputs are zero. If either input is one, the output is zero. Think of an all clear light that comes on only when every sensor reads zero. Remember it like this: NOR means none on.",
    narrationDeep:
      "Like NAND, NOR is a universal gate. Join its inputs together and it becomes a NOT. Put a NOT in front of each input and it behaves like an AND. The guidance computer that flew the Apollo missions was built almost entirely out of NOR gates. Every calculation it made was a huge network of this one simple gate.",
    write: { prompt: "An all-clear light should be on only when both sensors X and Y read 0. Write the expression.", answer: "NOT (X OR Y)" },
  },
  {
    kind: "circuit", id: "combine", title: "Gates working together",
    tagline: "Connect the output of one gate to the input of the next and you can build almost anything.",
    rule: "Follow the signal from the inputs to the output, writing down the value on every wire.",
    notes: [
      "A circuit is gates joined by wires: the output of one feeds the input of another.",
      "To find the output, work from left to right and fill in each wire.",
      "A half adder adds two bits: XOR gives the sum, AND gives the carry.",
    ],
    deepNotes: [
      "Chain enough half adders together and you can add numbers of any size. That is how a processor's arithmetic unit begins.",
      "To design a circuit, work backwards: start from the output you want and ask which gate could produce it.",
    ],
    mnemonic: "Read left to right. Design right to left.",
    narration:
      "Real circuits connect gates together, so that the output of one becomes the input of the next. Take a burglar alarm. The siren should sound if the door OR the window is open, AND the alarm is armed. An OR gate looks at the door and window, and its output goes into an AND gate together with the armed switch. Follow the signal from left to right, and you can always work out the output. Now the half adder. It adds two bits. An X-OR gate produces the sum bit, and an AND gate produces the carry. One plus one gives sum zero, carry one, which is binary two.",
    narrationDeep:
      "Chain enough half adders together and you can add numbers of any size. That is how the arithmetic unit of every processor starts. When you read a circuit, work from the inputs towards the output, writing down the value on every wire. When you design one, work the other way: start from the output you want and ask which gate could produce it.",
    circuits: [
      {
        id: "alarm", title: "Burglar alarm",
        blurb: "The siren sounds if the door OR the window is open, AND the alarm is armed.",
        spec: {
          inputs: ["D", "W", "E"],
          gates: [{ id: "g1", gate: "OR", from: ["D", "W"] }, { id: "g2", gate: "AND", from: ["g1", "E"] }],
          outputs: [{ id: "S", label: "Siren", from: "g2" }],
        },
        expressions: [{ label: "Siren", expr: "(D OR W) AND E" }],
        goals: [
          { text: "Sound the siren using only the window (door closed).", want: { D: 0, W: 1, S: 1 } },
          { text: "Open the door and window but keep the siren silent. What is missing?", want: { D: 1, W: 1, S: 0 } },
          { text: "Sound the siren with both the door and the window open.", want: { D: 1, W: 1, S: 1 } },
        ],
      },
      {
        id: "adder", title: "Half adder",
        blurb: "Adds two bits. Sum is the answer's lowest digit, Carry is the digit that spills over.",
        spec: {
          inputs: ["A", "B"],
          gates: [{ id: "x", gate: "XOR", from: ["A", "B"] }, { id: "c", gate: "AND", from: ["A", "B"] }],
          outputs: [{ id: "Sum", label: "Sum", from: "x" }, { id: "Carry", label: "Carry", from: "c" }],
        },
        expressions: [{ label: "Sum", expr: "A XOR B" }, { label: "Carry", expr: "A AND B" }],
        goals: [
          { text: "Make 0 + 1: Sum 1 and Carry 0.", want: { Sum: 1, Carry: 0 } },
          { text: "Make 1 + 1: Sum 0 and Carry 1. That is binary 10, which is two.", want: { Sum: 0, Carry: 1 } },
        ],
      },
      {
        id: "universal", title: "A NOT built from a NAND",
        blurb: "Both NAND inputs are tied to the same wire, so it behaves as a NOT.",
        spec: { inputs: ["A"], gates: [{ id: "n", gate: "NAND", from: ["A", "A"] }], outputs: [{ id: "Q", label: "Q", from: "n" }] },
        expressions: [{ label: "Q", expr: "A NAND A" }],
        goals: [{ text: "Make Q = 1.", want: { Q: 1 } }, { text: "Make Q = 0.", want: { Q: 0 } }],
      },
    ],
  },
];

export const CHAPTER_COUNT = CHAPTERS.length;
