export const SEARCHING_ALGORITHMS = {
  linear: {
    id: 'linear',
    name: 'Linear Search',
    timeBest: 'O(1)',
    timeAvg: 'O(n)',
    timeWorst: 'O(n)',
    space: 'O(1)',
    requirement: 'Any array',
    summary:
      'Checks each element sequentially from index 0 until the target value is found or the array ends.',
    pseudocode: [
      'for i = 0 to n - 1:',
      '  if arr[i] == target:',
      '    return i',
      'return -1',
    ],
  },
  binary: {
    id: 'binary',
    name: 'Binary Search',
    timeBest: 'O(1)',
    timeAvg: 'O(log n)',
    timeWorst: 'O(log n)',
    space: 'O(1)',
    requirement: 'Sorted array',
    summary:
      'Repeatedly halves the search interval by comparing the middle element with the target, eliminating half of the remaining elements each step.',
    pseudocode: [
      'low = 0, high = n - 1',
      'while low <= high:',
      '  mid = floor((low + high) / 2)',
      '  if arr[mid] == target: return mid',
      '  if arr[mid] < target: low = mid + 1',
      '  else: high = mid - 1',
      'return -1',
    ],
  },
};

export function generateSearchSteps(algorithmId, inputArray, target) {
  const arr =
    algorithmId === 'binary' ? [...inputArray].sort((a, b) => a - b) : [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;

  if (algorithmId === 'linear') {
    steps.push({
      array: arr,
      current: null,
      found: null,
      low: null,
      high: null,
      mid: null,
      eliminated: [],
      comparisons: 0,
      line: 0,
      message: `Searching for ${target} sequentially from index 0.`,
    });

    const eliminated = [];
    for (let i = 0; i < n; i++) {
      comparisons++;
      steps.push({
        array: arr,
        current: i,
        found: null,
        low: null,
        high: null,
        mid: null,
        eliminated: [...eliminated],
        comparisons,
        line: 1,
        message: `Checking index ${i}: is ${arr[i]} == ${target}?`,
      });
      if (arr[i] === target) {
        steps.push({
          array: arr,
          current: i,
          found: i,
          low: null,
          high: null,
          mid: null,
          eliminated: [...eliminated],
          comparisons,
          line: 2,
          message: `Found ${target} at index ${i} after ${comparisons} comparisons!`,
        });
        return steps;
      }
      eliminated.push(i);
    }

    steps.push({
      array: arr,
      current: null,
      found: -1,
      low: null,
      high: null,
      mid: null,
      eliminated: [...eliminated],
      comparisons,
      line: 3,
      message: `Target ${target} is not in the array (checked all ${n} elements).`,
    });
  } else {
    let low = 0;
    let high = n - 1;
    const eliminated = new Set();

    steps.push({
      array: arr,
      current: null,
      found: null,
      low,
      high,
      mid: null,
      eliminated: [],
      comparisons: 0,
      line: 0,
      message: `Binary Search requires a sorted array. Initial window: [${low}..${high}].`,
    });

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      comparisons++;
      steps.push({
        array: arr,
        current: mid,
        found: null,
        low,
        high,
        mid,
        eliminated: [...eliminated],
        comparisons,
        line: 2,
        message: `mid = ${mid} (value ${arr[mid]}). Comparing with target ${target}.`,
      });

      if (arr[mid] === target) {
        steps.push({
          array: arr,
          current: mid,
          found: mid,
          low,
          high,
          mid,
          eliminated: [...eliminated],
          comparisons,
          line: 3,
          message: `Found ${target} at index ${mid} in ${comparisons} comparisons!`,
        });
        return steps;
      }

      if (arr[mid] < target) {
        for (let k = low; k <= mid; k++) eliminated.add(k);
        low = mid + 1;
        steps.push({
          array: arr,
          current: null,
          found: null,
          low,
          high,
          mid,
          eliminated: [...eliminated],
          comparisons,
          line: 4,
          message: `${arr[mid]} < ${target} — eliminating left half, setting low = ${low}.`,
        });
      } else {
        for (let k = mid; k <= high; k++) eliminated.add(k);
        high = mid - 1;
        steps.push({
          array: arr,
          current: null,
          found: null,
          low,
          high,
          mid,
          eliminated: [...eliminated],
          comparisons,
          line: 5,
          message: `${arr[mid]} > ${target} — eliminating right half, setting high = ${high}.`,
        });
      }
    }

    steps.push({
      array: arr,
      current: null,
      found: -1,
      low,
      high,
      mid: null,
      eliminated: [...eliminated],
      comparisons,
      line: 6,
      message: `low (${low}) > high (${high}) — target ${target} not found.`,
    });
  }

  return steps;
}
