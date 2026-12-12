export const SORTING_ALGORITHMS = {
  bubble: {
    id: 'bubble',
    name: 'Bubble Sort',
    timeBest: 'O(n)',
    timeAvg: 'O(n²)',
    timeWorst: 'O(n²)',
    space: 'O(1)',
    stable: 'Yes',
    summary:
      'Repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order. Larger values "bubble" to the end each pass.',
    pseudocode: [
      'for i = 0 to n - 2:',
      '  swapped = false',
      '  for j = 0 to n - i - 2:',
      '    if arr[j] > arr[j + 1]:',
      '      swap(arr[j], arr[j + 1])',
      '      swapped = true',
      '  if not swapped: break',
    ],
  },
  selection: {
    id: 'selection',
    name: 'Selection Sort',
    timeBest: 'O(n²)',
    timeAvg: 'O(n²)',
    timeWorst: 'O(n²)',
    space: 'O(1)',
    stable: 'No',
    summary:
      'Divides the array into a sorted prefix and an unsorted suffix. Each pass finds the minimum element in the unsorted part and swaps it into place.',
    pseudocode: [
      'for i = 0 to n - 2:',
      '  minIdx = i',
      '  for j = i + 1 to n - 1:',
      '    if arr[j] < arr[minIdx]:',
      '      minIdx = j',
      '  if minIdx != i:',
      '    swap(arr[i], arr[minIdx])',
    ],
  },
  insertion: {
    id: 'insertion',
    name: 'Insertion Sort',
    timeBest: 'O(n)',
    timeAvg: 'O(n²)',
    timeWorst: 'O(n²)',
    space: 'O(1)',
    stable: 'Yes',
    summary:
      'Builds the sorted array one item at a time by taking the next element and shifting larger sorted elements right until it fits in its correct position.',
    pseudocode: [
      'for i = 1 to n - 1:',
      '  key = arr[i]',
      '  j = i - 1',
      '  while j >= 0 and arr[j] > key:',
      '    arr[j + 1] = arr[j]',
      '    j = j - 1',
      '  arr[j + 1] = key',
    ],
  },
  merge: {
    id: 'merge',
    name: 'Merge Sort',
    timeBest: 'O(n log n)',
    timeAvg: 'O(n log n)',
    timeWorst: 'O(n log n)',
    space: 'O(n)',
    stable: 'Yes',
    summary:
      'Divide-and-conquer algorithm that splits the array in half recursively until single-element subarrays remain, then merges them back in sorted order.',
    pseudocode: [
      'function mergeSort(arr, l, r):',
      '  if l >= r: return',
      '  mid = floor((l + r) / 2)',
      '  mergeSort(arr, l, mid)',
      '  mergeSort(arr, mid + 1, r)',
      '  merge(arr, l, mid, r)',
    ],
  },
  quick: {
    id: 'quick',
    name: 'Quick Sort',
    timeBest: 'O(n log n)',
    timeAvg: 'O(n log n)',
    timeWorst: 'O(n²)',
    space: 'O(log n)',
    stable: 'No',
    summary:
      'Picks a pivot element, partitions the array so elements smaller than the pivot come before it and larger ones after, then recursively sorts both partitions.',
    pseudocode: [
      'function quickSort(arr, low, high):',
      '  if low < high:',
      '    p = partition(arr, low, high)',
      '    quickSort(arr, low, p - 1)',
      '    quickSort(arr, p + 1, high)',
      'function partition(arr, low, high):',
      '  pivot = arr[high]; swap smaller left',
    ],
  },
};

export function generateSortingSteps(algorithmId, initialArray) {
  const arr = [...initialArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = ({
    comparing = [],
    swapping = [],
    sorted = [],
    pivot = null,
    range = null,
    line = 0,
    message = '',
  }) => {
    steps.push({
      array: [...arr],
      comparing,
      swapping,
      sorted: [...sorted],
      pivot,
      range,
      comparisons,
      swaps,
      line,
      message,
    });
  };

  pushStep({
    line: 0,
    message: `Ready to run ${SORTING_ALGORITHMS[algorithmId].name} on ${n} elements.`,
  });

  if (algorithmId === 'bubble') {
    const sorted = new Set();
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      pushStep({
        sorted,
        line: 1,
        message: `Pass ${i + 1}: scanning unsorted prefix [0..${n - i - 1}].`,
      });
      for (let j = 0; j < n - i - 1; j++) {
        comparisons++;
        pushStep({
          comparing: [j, j + 1],
          sorted,
          line: 3,
          message: `Comparing arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps++;
          swapped = true;
          pushStep({
            swapping: [j, j + 1],
            sorted,
            line: 4,
            message: `${arr[j + 1]} > ${arr[j]} — swapped indices ${j} and ${j + 1}.`,
          });
        }
      }
      sorted.add(n - i - 1);
      if (!swapped) {
        for (let k = 0; k < n; k++) sorted.add(k);
        pushStep({
          sorted,
          line: 6,
          message: 'No swaps in this pass — array is already sorted. Stopping early!',
        });
        return steps;
      }
    }
    for (let k = 0; k < n; k++) sorted.add(k);
    pushStep({ sorted, line: 6, message: 'Bubble Sort complete! All elements are sorted.' });
  } else if (algorithmId === 'selection') {
    const sorted = new Set();
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      pushStep({
        pivot: minIdx,
        sorted,
        line: 1,
        message: `Pass ${i + 1}: assuming index ${i} (${arr[i]}) is the minimum.`,
      });
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        pushStep({
          comparing: [j, minIdx],
          pivot: minIdx,
          sorted,
          line: 3,
          message: `Comparing arr[${j}] (${arr[j]}) with current min arr[${minIdx}] (${arr[minIdx]}).`,
        });
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          pushStep({
            pivot: minIdx,
            sorted,
            line: 4,
            message: `New minimum found at index ${minIdx} (${arr[minIdx]}).`,
          });
        }
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        swaps++;
        pushStep({
          swapping: [i, minIdx],
          sorted,
          line: 6,
          message: `Swapped minimum ${arr[i]} into sorted position ${i}.`,
        });
      }
      sorted.add(i);
    }
    for (let k = 0; k < n; k++) sorted.add(k);
    pushStep({ sorted, line: 6, message: 'Selection Sort complete!' });
  } else if (algorithmId === 'insertion') {
    const sorted = new Set([0]);
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      pushStep({
        pivot: i,
        sorted,
        line: 1,
        message: `Selected key = ${key} at index ${i} to insert into sorted prefix [0..${i - 1}].`,
      });
      while (j >= 0) {
        comparisons++;
        pushStep({
          comparing: [j, j + 1],
          pivot: j + 1,
          sorted,
          line: 3,
          message: `Comparing key (${key}) with arr[${j}] (${arr[j]}).`,
        });
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          swaps++;
          pushStep({
            swapping: [j, j + 1],
            sorted,
            line: 4,
            message: `Shifted arr[${j}] (${arr[j]}) right to index ${j + 1}.`,
          });
          j--;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      sorted.add(i);
      pushStep({
        pivot: j + 1,
        sorted,
        line: 6,
        message: `Placed key (${key}) at index ${j + 1}.`,
      });
    }
    for (let k = 0; k < n; k++) sorted.add(k);
    pushStep({ sorted, line: 6, message: 'Insertion Sort complete!' });
  } else if (algorithmId === 'merge') {
    const sorted = new Set();
    const mergeSort = (l, r) => {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      pushStep({
        range: [l, r],
        pivot: mid,
        sorted,
        line: 2,
        message: `Splitting range [${l}..${r}] at midpoint ${mid}.`,
      });
      mergeSort(l, mid);
      mergeSort(mid + 1, r);

      const left = arr.slice(l, mid + 1);
      const right = arr.slice(mid + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;

      while (i < left.length && j < right.length) {
        comparisons++;
        pushStep({
          comparing: [l + i, mid + 1 + j],
          range: [l, r],
          sorted,
          line: 5,
          message: `Merging [${l}..${r}]: comparing ${left[i]} and ${right[j]}.`,
        });
        if (left[i] <= right[j]) {
          arr[k] = left[i++];
        } else {
          arr[k] = right[j++];
        }
        swaps++;
        pushStep({
          swapping: [k],
          range: [l, r],
          sorted,
          line: 5,
          message: `Placed ${arr[k]} at index ${k}.`,
        });
        k++;
      }
      while (i < left.length) {
        arr[k] = left[i++];
        swaps++;
        pushStep({
          swapping: [k],
          range: [l, r],
          sorted,
          line: 5,
          message: `Copied remaining left value ${arr[k]} to index ${k}.`,
        });
        k++;
      }
      while (j < right.length) {
        arr[k] = right[j++];
        swaps++;
        pushStep({
          swapping: [k],
          range: [l, r],
          sorted,
          line: 5,
          message: `Copied remaining right value ${arr[k]} to index ${k}.`,
        });
        k++;
      }
      if (l === 0 && r === n - 1) {
        for (let idx = l; idx <= r; idx++) sorted.add(idx);
      }
    };

    mergeSort(0, n - 1);
    for (let k = 0; k < n; k++) sorted.add(k);
    pushStep({ sorted, line: 5, message: 'Merge Sort complete!' });
  } else if (algorithmId === 'quick') {
    const sorted = new Set();

    const partition = (low, high) => {
      const pivotVal = arr[high];
      let i = low - 1;
      pushStep({
        pivot: high,
        range: [low, high],
        sorted,
        line: 6,
        message: `Partitioning [${low}..${high}] with pivot = ${pivotVal} (index ${high}).`,
      });
      for (let j = low; j < high; j++) {
        comparisons++;
        pushStep({
          comparing: [j, high],
          pivot: high,
          range: [low, high],
          sorted,
          line: 6,
          message: `Comparing arr[${j}] (${arr[j]}) with pivot (${pivotVal}).`,
        });
        if (arr[j] < pivotVal) {
          i++;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swaps++;
            pushStep({
              swapping: [i, j],
              pivot: high,
              range: [low, high],
              sorted,
              line: 6,
              message: `${arr[i]} < pivot — swapped indices ${i} and ${j}.`,
            });
          }
        }
      }
      if (i + 1 !== high) {
        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        swaps++;
      }
      sorted.add(i + 1);
      pushStep({
        swapping: [i + 1, high],
        pivot: i + 1,
        range: [low, high],
        sorted,
        line: 2,
        message: `Pivot ${pivotVal} locked into its final sorted index ${i + 1}.`,
      });
      return i + 1;
    };

    const quickSort = (low, high) => {
      if (low < high) {
        const p = partition(low, high);
        quickSort(low, p - 1);
        quickSort(p + 1, high);
      } else if (low === high) {
        sorted.add(low);
      }
    };

    quickSort(0, n - 1);
    for (let k = 0; k < n; k++) sorted.add(k);
    pushStep({ sorted, line: 1, message: 'Quick Sort complete!' });
  }

  return steps;
}
