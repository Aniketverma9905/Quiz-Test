const CONCEPT_CARD = {
  title: "Binary Search",
  learningObjective:
    "Explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.",
  learningNotes: [
    "Binary Search is an efficient searching algorithm used to find an element in a sorted collection.",
    "Instead of checking every element one by one, it repeatedly divides the search range into two halves.",
    "For an array sorted in ascending order: 1. Initialise low to the first index (0) and high to the last index. 2. Calculate mid = floor((low + high) / 2). 3. Compare array[mid] with target: if equal, found; if array[mid] < target, set low = mid + 1; if array[mid] > target, set high = mid - 1. 4. Repeat while low <= high. 5. If low > high, target is not present.",
    "Time complexity: O(log n). Auxiliary space (iterative): O(1). Assumes distinct elements sorted in ascending order."
  ],
  practiceProblem: {
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    prompt:
      "Explain how Binary Search locates target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]. Include initial low and high, each mid index and array[mid], how low or high updates, final index, and number of middle elements inspected."
  },
  referenceAnswer: {
    iterations: [
      { iteration: 1, low: 0, high: 8, mid: 4, value: 23, decision: "31 is greater than 23. Set low = 5" },
      { iteration: 2, low: 5, high: 8, mid: 6, value: 38, decision: "31 is smaller than 38. Set high = 5" },
      { iteration: 3, low: 5, high: 5, mid: 5, value: 31, decision: "Target found at index 5" }
    ],
    finalIndex: 5,
    middleElementsInspected: 3,
    conciseSolution:
      "Initial boundaries: low = 0, high = 8.\n" +
      "• Iteration 1: mid = floor((0 + 8) / 2) = 4, array[4] = 23. Since 31 > 23, search the right half by setting low = 5.\n" +
      "• Iteration 2: mid = floor((5 + 8) / 2) = 6, array[6] = 38. Since 31 < 38, search the left half by setting high = 5.\n" +
      "• Iteration 3: mid = floor((5 + 5) / 2) = 5, array[5] = 31. Target found at index 5!\n" +
      "Total middle elements inspected: 3 (indices 4, 6, 5)."
  },
  evaluationCheckpoints: [
    "Why Binary Search requires sorted input",
    "Initial low = 0 and high = 8",
    "Middle index sequence: 4, 6, 5 (and values 23, 38, 31)",
    "Correct low/high updates (low = 5, then high = 5)",
    "Final index 5 and 3 middle elements inspected"
  ]
};

module.exports = { CONCEPT_CARD };
