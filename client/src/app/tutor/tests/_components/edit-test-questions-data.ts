export type EditTestQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
};

export const initialEditTestQuestions: EditTestQuestion[] = [
  {
    id: "q1",
    prompt: "An actuator is a component that:",
    options: [
      "Stores programs permanently",
      "Converts an electrical signal into movement, force or sound",
      "Supplies power to the Arduino",
      "Converts a physical condition into an electrical signal",
    ],
    correctIndex: 1,
  },
  {
    id: "q2",
    prompt: "Which of the following is an actuator?",
    options: [
      "A PIR sensor",
      "A servo motor",
      "A DHT11 sensor",
      "An HC-SR04 sensor",
    ],
    correctIndex: 1,
  },
  {
    id: "q3",
    prompt: "A DC motor must not be connected directly to an Arduino pin because:",
    options: [
      "Motors work only with the Servo library",
      "A motor needs a signal of 0 V to run",
      "A pin can safely supply only about 40 mA, but a motor can draw far more",
      "The pin cannot be set to HIGH",
    ],
    correctIndex: 2,
  },
  {
    id: "q4",
    prompt: "A motor driver such as the L298N is used to:",
    options: [
      "Convert the motor into a servo",
      "Switch a large motor current using small control signals from the Arduino",
      "Measure the speed of the motor",
      "Store the sketch in memory",
    ],
    correctIndex: 1,
  },
  {
    id: "q5",
    prompt: "On an L298N channel, setting IN1 to LOW and IN2 to HIGH makes the motor:",
    options: [
      "Spin forward",
      "Spin in reverse",
      "Stop and stay powered off for good",
      "Spin forward at half speed",
    ],
    correctIndex: 1,
  },
  {
    id: "q6",
    prompt: "The ENA pin of the L298N is used to control the motor’s:",
    options: [
      "Speed, using a PWM signal",
      "Temperature",
      "Direction only",
      "Colour",
    ],
    correctIndex: 0,
  },
  {
    id: "q7",
    prompt: "Which Arduino function can generate a PWM output?",
    options: ["digitalRead()", "analogWrite()", "pinMode()", "millis()"],
    correctIndex: 1,
  },
  {
    id: "q8",
    prompt: "A sensor is a component that:",
    options: [
      "Turns electrical energy into movement",
      "Stores the program",
      "Detects a physical condition and produces a signal",
      "Increases the current from an output pin",
    ],
    correctIndex: 2,
  },
  {
    id: "q9",
    prompt: "Why is a diode often placed across a DC motor?",
    options: [
      "To protect the circuit from voltage spikes",
      "To make the motor spin faster",
      "To measure its temperature",
      "To change the Arduino clock speed",
    ],
    correctIndex: 0,
  },
  {
    id: "q10",
    prompt: "A hobby servo is typically controlled by:",
    options: [
      "Changing the supply wire colour",
      "Sending timed control pulses",
      "Connecting it directly to an analog input",
      "Using a thermistor",
    ],
    correctIndex: 1,
  },
  {
    id: "q11",
    prompt: "What does pinMode(pin, OUTPUT) do?",
    options: [
      "Sets a pin to send a signal",
      "Reads the serial monitor",
      "Stops the processor",
      "Measures motor speed",
    ],
    correctIndex: 0,
  },
  {
    id: "q12",
    prompt: "When using a separate motor power supply, what should usually be shared with the Arduino?",
    options: [
      "The USB cable",
      "The common ground",
      "The reset button",
      "The analog reference only",
    ],
    correctIndex: 1,
  },
  {
    id: "q13",
    prompt: "An H-bridge allows a DC motor to:",
    options: [
      "Measure light intensity",
      "Change direction of rotation",
      "Store sensor readings",
      "Run without a power supply",
    ],
    correctIndex: 1,
  },
  {
    id: "q14",
    prompt: "Increasing the duty cycle of a PWM signal generally increases the:",
    options: [
      "Average power delivered to a load",
      "Number of Arduino pins",
      "Resistance of a wire",
      "Serial baud rate",
    ],
    correctIndex: 0,
  },
  {
    id: "q15",
    prompt: "What is the purpose of a current-limiting resistor with an LED?",
    options: [
      "To reverse the LED polarity",
      "To prevent excessive current",
      "To store a digital value",
      "To increase the supply voltage",
    ],
    correctIndex: 1,
  },
  {
    id: "q16",
    prompt: "Which component converts movement into an electrical signal?",
    options: [
      "A sensor",
      "A motor driver",
      "An actuator",
      "A power switch",
    ],
    correctIndex: 0,
  },
  {
    id: "q17",
    prompt: "What does digitalWrite(pin, HIGH) do to an output pin?",
    options: [
      "Sets it to a logic-high voltage",
      "Changes it to an analog input",
      "Disconnects its ground",
      "Starts the bootloader",
    ],
    correctIndex: 0,
  },
  {
    id: "q18",
    prompt: "In Arduino code, delay(1000) pauses execution for approximately:",
    options: ["One millisecond", "One second", "One minute", "One hour"],
    correctIndex: 1,
  },
  {
    id: "q19",
    prompt: "INPUT_PULLUP configures a digital input to use:",
    options: [
      "An internal pull-up resistor",
      "An external motor driver",
      "A PWM output",
      "A current-limiting diode",
    ],
    correctIndex: 0,
  },
  {
    id: "q20",
    prompt: "What should be checked before powering an Arduino motor circuit?",
    options: [
      "Only the colour of the jumper wires",
      "Motor current and power-supply ratings",
      "The monitor brightness",
      "The browser zoom level",
    ],
    correctIndex: 1,
  },
];
