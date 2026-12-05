const QUESTION_BANK = [
  {
    id: "set-01",
    number: "Set 01",
    title: "Understanding Binary Search",
    difficulty: "Basic",
    question: "What is the main idea behind Binary Search?",
    hint1:
      "Think about how searching a sorted list differs from checking every item one by one. How does Binary Search reduce the search space on each step?",
    hint2:
      "Binary Search repeatedly checks the middle element of the current range and eliminates half of the remaining elements at each step.",
    workedSolution:
      "Main idea: Binary Search works on a sorted array by checking the middle element and eliminating half of the search space after each comparison (repeating until the target is found or the range is empty), giving O(log n) time.",
    checkAnswer(lower) {
      const mentionsHalf = /(half|halv|divide|middle|mid)/.test(lower);
      const mentionsSortedOrEliminate = /(sorted|eliminate|discard|narrow|rule out|log)/.test(lower);
      return mentionsHalf && mentionsSortedOrEliminate;
    }
  },
  {
    id: "set-02",
    number: "Set 02",
    title: "Sorted Array",
    difficulty: "Basic",
    question: "Why must the array be sorted for this Binary Search exercise?",
    hint1:
      "When we compare target 31 with the middle element, how do we know for sure which half can be safely ignored?",
    hint2:
      "Because the array is sorted in ascending order, every element to the left of mid is smaller and every element to the right is larger—so we can safely discard half.",
    workedSolution:
      "The array [3, 8, 12, 17, 23, 31, 38, 42, 56] must be sorted so that comparing target 31 with array[mid] guarantees which half cannot contain 31 and can be safely eliminated.",
    checkAnswer(lower) {
      return /(order|sorted|smaller|greater|larger|left|right)/.test(lower) &&
        /(half|discard|eliminate|ignore|guarantee|know|rule out|left|right)/.test(lower);
    }
  },
  {
    id: "set-03",
    number: "Set 03",
    title: "Initial Boundaries",
    difficulty: "Basic",
    question: "What should be the initial values of low and high?",
    hint1:
      "Array indices in [3, 8, 12, 17, 23, 31, 38, 42, 56] start at 0. With 9 elements, what is the last valid index?",
    hint2:
      "Initialise low to the first index (0) and high to n - 1, where n = 9.",
    workedSolution:
      "Initial boundaries: low = 0 (first index, value 3) and high = 8 (last index n - 1 = 8, value 56).",
    checkAnswer(lower) {
      const hasLow0 = /low\s*(=|is|:)?\s*0|\b0\b/.test(lower);
      const hasHigh8 = /high\s*(=|is|:)?\s*8|\b8\b/.test(lower);
      return hasLow0 && hasHigh8;
    }
  },
  {
    id: "set-04",
    number: "Set 04",
    title: "Finding the First Mid",
    difficulty: "Basic",
    question: "Calculate the first middle index using low and high.",
    hint1:
      "Use the formula mid = floor((low + high) / 2) with initial values low = 0 and high = 8.",
    hint2:
      "Substitute low = 0 and high = 8 into floor((0 + 8) / 2) to get the first middle index.",
    workedSolution:
      "First middle index: mid = floor((0 + 8) / 2) = floor(8 / 2) = 4.",
    checkAnswer(lower) {
      return /(mid\s*(=|is|:)?\s*4|index\s*4|\b4\b)/.test(lower);
    }
  },
  {
    id: "set-05",
    number: "Set 05",
    title: "Middle Element",
    difficulty: "Basic",
    question: "What value is present at the first middle index?",
    hint1:
      "Remember array indices start at 0: idx 0 is 3, idx 1 is 8, idx 2 is 12, idx 3 is 17...",
    hint2:
      "Look up the element at index 4 (the 5th element) in [3, 8, 12, 17, 23, 31, 38, 42, 56].",
    workedSolution:
      "At the first middle index mid = 4, the value is array[4] = 23.",
    checkAnswer(lower) {
      return /\b23\b/.test(lower);
    }
  },
  {
    id: "set-06",
    number: "Set 06",
    title: "Comparing Values",
    difficulty: "Basic",
    question: "Is the target 31 greater or smaller than the middle value?",
    hint1:
      "First recall the value at mid = 4 (array[4] = 23), then compare it directly with target 31.",
    hint2:
      "Compare 31 and 23: since 31 > 23, which direction does that point us in the sorted array?",
    workedSolution:
      "Target 31 is greater than the first middle value array[4] = 23 (31 > 23).",
    checkAnswer(lower) {
      return /(greater|bigger|larger|>)/.test(lower) && !/smaller|less|</.test(lower);
    }
  },
  {
    id: "set-07",
    number: "Set 07",
    title: "Updating Low",
    difficulty: "Intermediate",
    question: "Which boundary should change when the target is greater than the middle value?",
    hint1:
      "Since 31 > 23, the target must lie in the right half of the current range [0..8]. Which pointer marks the left end of the range?",
    hint2:
      "We discard the left half including mid = 4 by updating low = mid + 1. What new value does low take?",
    workedSolution:
      "The low boundary changes: set low = mid + 1 = 4 + 1 = 5 (while high remains 8).",
    checkAnswer(lower) {
      return /low/.test(lower) && (/5/.test(lower) || /mid\s*\+\s*1/.test(lower));
    }
  },
  {
    id: "set-08",
    number: "Set 08",
    title: "Second Middle",
    difficulty: "Intermediate",
    question: "After updating low, what is the next middle index?",
    hint1:
      "Now low = 5 and high = 8. Apply mid = floor((low + high) / 2).",
    hint2:
      "Compute floor((5 + 8) / 2) = floor(13 / 2) = floor(6.5).",
    workedSolution:
      "With low = 5 and high = 8, the second middle index is mid = floor((5 + 8) / 2) = 6.",
    checkAnswer(lower) {
      return /(mid\s*(=|is|:)?\s*6|index\s*6|\b6\b)/.test(lower);
    }
  },
  {
    id: "set-09",
    number: "Set 09",
    title: "Second Comparison",
    difficulty: "Intermediate",
    question: "Compare the target with the value at the second middle index.",
    hint1:
      "At the second middle index mid = 6, check what value is stored at array[6] in [3, 8, 12, 17, 23, 31, 38, 42, 56].",
    hint2:
      "array[6] = 38. Compare target 31 with 38: is 31 smaller or greater than 38?",
    workedSolution:
      "At mid = 6, array[6] = 38. Target 31 is smaller than 38 (31 < 38), so we must search the left half.",
    checkAnswer(lower) {
      const has38 = /\b38\b/.test(lower);
      const hasSmaller = /(smaller|less|<|left)/.test(lower);
      return has38 && hasSmaller;
    }
  },
  {
    id: "set-10",
    number: "Set 10",
    title: "Updating High",
    difficulty: "Intermediate",
    question: "Which boundary should change when the target is smaller than the middle value?",
    hint1:
      "Since 31 < 38, the target cannot be at index 6 or anywhere to its right. Which boundary marks the right end of our range?",
    hint2:
      "We discard the right half including mid = 6 by updating high = mid - 1. What value does high become?",
    workedSolution:
      "The high boundary changes: set high = mid - 1 = 6 - 1 = 5 (while low stays 5).",
    checkAnswer(lower) {
      return /high/.test(lower) && (/5/.test(lower) || /mid\s*-\s*1/.test(lower));
    }
  },
  {
    id: "set-11",
    number: "Set 11",
    title: "Third Middle",
    difficulty: "Intermediate",
    question: "Calculate the next middle index after updating high.",
    hint1:
      "After updating high = 5, both low = 5 and high = 5. Apply mid = floor((low + high) / 2).",
    hint2:
      "Compute floor((5 + 5) / 2) = floor(10 / 2).",
    workedSolution:
      "With low = 5 and high = 5, the third middle index is mid = floor((5 + 5) / 2) = 5.",
    checkAnswer(lower) {
      return /(mid\s*(=|is|:)?\s*5|index\s*5|\b5\b)/.test(lower);
    }
  },
  {
    id: "set-12",
    number: "Set 12",
    title: "Finding the Target",
    difficulty: "Intermediate",
    question: "Does the value at the third middle index match 31?",
    hint1:
      "Check array[5] in [3, 8, 12, 17, 23, 31, 38, 42, 56] and compare it to target 31.",
    hint2:
      "At mid = 5, array[5] is 31. Does 31 == 31?",
    workedSolution:
      "Yes! At the third middle index mid = 5, array[5] = 31, which matches target 31.",
    checkAnswer(lower) {
      return /(yes|match|equal|found|31\s*==\s*31)/.test(lower);
    }
  },
  {
    id: "set-13",
    number: "Set 13",
    title: "Final Boundaries",
    difficulty: "Intermediate",
    question: "What are the final low and high values?",
    hint1:
      "Start from low = 0, high = 8. After Iteration 1, low updated to 5. After Iteration 2, how did high update?",
    hint2:
      "When target 31 is found on Iteration 3, neither low nor high has changed since high = 6 - 1 = 5.",
    workedSolution:
      "The final boundary values when target 31 is found are low = 5 and high = 5.",
    checkAnswer(lower) {
      const hasLow5 = /low\s*(=|is|:)?\s*5/.test(lower);
      const hasHigh5 = /high\s*(=|is|:)?\s*5/.test(lower);
      return hasLow5 && hasHigh5;
    }
  },
  {
    id: "set-14",
    number: "Set 14",
    title: "Correct Index",
    difficulty: "Intermediate",
    question: "At which array index is target 31 found?",
    hint1:
      "Count using 0-based indexing: idx 0 is 3, idx 1 is 8, idx 2 is 12, idx 3 is 17, idx 4 is 23...",
    hint2:
      "Target 31 is located at the third middle index we computed (mid = floor((5 + 5) / 2)).",
    workedSolution:
      "Target 31 is found at index 5 (array[5] = 31).",
    checkAnswer(lower) {
      return /(index\s*5|idx\s*5|mid\s*(=|is)?\s*5|\b5\b)/.test(lower);
    }
  },
  {
    id: "set-15",
    number: "Set 15",
    title: "Complete Trace",
    difficulty: "Advanced",
    question: "Complete the entire Binary Search trace using low, high and mid.",
    hint1:
      "Start with low = 0, high = 8, and compute mid = 4 (value 23). Show how low or high updates after comparing with 31.",
    hint2:
      "Trace all 3 iterations: mid = 4 (23 < 31 -> low = 5), then compute mid for [5..8] (38 > 31 -> high = 5), then mid for [5..5].",
    workedSolution:
      "Initial: low = 0, high = 8.\n• Iteration 1: mid = 4, array[4] = 23 (< 31) → low = 5.\n• Iteration 2: mid = 6, array[6] = 38 (> 31) → high = 5.\n• Iteration 3: mid = 5, array[5] = 31 → Found at index 5 (3 middle elements inspected).",
    checkAnswer(lower) {
      const hasLow0 = /low\s*(=|is|:)?\s*0/.test(lower);
      const hasHigh8 = /high\s*(=|is|:)?\s*8/.test(lower);
      const hasMid4 = /(mid\s*(=|is|:)?\s*4|index\s*4|array\[4\]\s*(=|is)?\s*23)/.test(lower);
      const hasLow5 = /low\s*(=|is|:|becomes|to)?\s*5/.test(lower);
      const hasMid6 = /(mid\s*(=|is|:)?\s*6|index\s*6|array\[6\]\s*(=|is)?\s*38)/.test(lower);
      const hasHigh5 = /high\s*(=|is|:|becomes|to)?\s*5/.test(lower);
      const hasMid5 = /(mid\s*(=|is|:)?\s*5|index\s*5|array\[5\]\s*(=|is)?\s*31|found at index 5)/.test(lower);
      return hasMid4 && hasLow5 && hasMid6 && hasHigh5 && hasMid5 && (hasLow0 || hasHigh8);
    }
  },
  {
    id: "set-16",
    number: "Set 16",
    title: "Trace Verification",
    difficulty: "Advanced",
    question: "Identify whether the sequence of middle indices 4 → 6 → 5 is correct.",
    hint1:
      "Verify each step using floor((low + high) / 2): start with [0..8], then update low or high based on array[mid] vs 31.",
    hint2:
      "Check: floor((0+8)/2) = 4 (23 < 31 -> low=5); floor((5+8)/2) = 6 (38 > 31 -> high=5); floor((5+5)/2) = 5 (31 == 31).",
    workedSolution:
      "Yes, the sequence 4 → 6 → 5 is correct: mid = 4 (23 < 31, low = 5), mid = 6 (38 > 31, high = 5), and mid = 5 (31 == 31, found).",
    checkAnswer(lower) {
      return /(yes|correct|valid|accurate|true)/.test(lower) &&
        (/23/.test(lower) || /38/.test(lower) || /low/.test(lower) || /high/.test(lower));
    }
  },
  {
    id: "set-17",
    number: "Set 17",
    title: "Common Mistake",
    difficulty: "Advanced",
    question: "Identify the mistake in an incorrect boundary update.",
    hint1:
      "Think about what happens if a learner sets low = mid instead of low = mid + 1, or updates high when target > array[mid].",
    hint2:
      "Since array[mid] has already been checked and is not equal to 31, we must exclude mid (low = mid + 1 or high = mid - 1) and move the right boundary only when target < array[mid].",
    workedSolution:
      "Common boundary mistakes include: (1) setting low = mid or high = mid instead of mid + 1 / mid - 1 (which can cause an infinite loop and re-checks mid), or (2) updating the wrong side (e.g., changing high instead of low when target > array[mid]).",
    checkAnswer(lower) {
      return /(mid\s*\+\s*1|mid\s*-\s*1|infinite|wrong|exclude|already checked|skip|low|high)/.test(lower) &&
        /(mistake|error|wrong|loop|instead|should|update)/.test(lower);
    }
  },
  {
    id: "set-18",
    number: "Set 18",
    title: "Index vs Value",
    difficulty: "Advanced",
    question: "Explain the difference between the array index and the value stored at that index.",
    hint1:
      "In our array, low, high, and mid are positions (0 to 8), whereas 23, 31, and 38 are numbers inside the array.",
    hint2:
      "Explain how mid (an index like 4 or 5) differs from array[mid] (the stored value like 23 or 31) using an example from the problem.",
    workedSolution:
      "An array index is the 0-based position in the array (e.g., mid = 5), while the value is the data stored at that position (e.g., array[5] = 31). Binary Search computes mid using indices, then compares target 31 with the value array[mid].",
    checkAnswer(lower) {
      return /(index|position)/.test(lower) &&
        /(value|element|stored|data)/.test(lower) &&
        /(array\[|31|23|38|mid|5|4|6)/.test(lower);
    }
  },
  {
    id: "set-19",
    number: "Set 19",
    title: "Elements Inspected",
    difficulty: "Advanced",
    question: "How many middle elements were inspected before finding 31?",
    hint1:
      "Count each mid position checked across the iterations: first mid = 4 (23), second mid = 6 (38), third mid = 5 (31).",
    hint2:
      "Total middle elements inspected equals the number of iterations needed to land on 31 (indices 4, 6, and 5).",
    workedSolution:
      "3 middle elements were inspected in total: array[4] = 23, array[6] = 38, and array[5] = 31.",
    checkAnswer(lower) {
      return /\b(3|three)\b/.test(lower);
    }
  },
  {
    id: "set-20",
    number: "Set 20",
    title: "Explain Your Reasoning",
    difficulty: "Advanced",
    question: "Explain the complete Binary Search process step by step in your own words.",
    hint1:
      "Include why the array is sorted, how low = 0 and high = 8 start, how mid = floor((low + high) / 2) is chosen, and how boundaries shrink.",
    hint2:
      "Walk through all 3 steps on [3, 8, 12, 17, 23, 31, 38, 42, 56] for target 31: mid 4 (23) -> low = 5, mid 6 (38) -> high = 5, mid 5 (31) found!",
    workedSolution:
      "Binary Search begins on the sorted array with low = 0 and high = 8. Each step computes mid = floor((low + high) / 2) and compares array[mid] with 31: at mid = 4 (23 < 31) we discard the left half (low = 5); at mid = 6 (38 > 31) we discard the right half (high = 5); at mid = 5 (31 == 31) we find target 31 at index 5 after inspecting 3 middle elements.",
    checkAnswer(lower) {
      const hasStart = /(low\s*(=|is)?\s*0|high\s*(=|is)?\s*8|sorted)/.test(lower);
      const hasMid4 = /(4|23)/.test(lower);
      const hasMid6 = /(6|38)/.test(lower);
      const hasMid5 = /(5|31)/.test(lower);
      return hasStart && hasMid4 && hasMid6 && hasMid5;
    }
  }
];

function getQuestionById(id) {
  return QUESTION_BANK.find((q) => q.id === id) || null;
}

function listPublicQuestions() {
  return QUESTION_BANK.map(({ id, number, title, difficulty, question }) => ({
    id,
    number,
    title,
    difficulty,
    question
  }));
}

module.exports = {
  QUESTION_BANK,
  getQuestionById,
  listPublicQuestions
};
