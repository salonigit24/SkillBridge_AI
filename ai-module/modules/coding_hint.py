"""
Coding Practice AI Hint Generator module.
Analyzes the problem context, topics, and user code to generate progressive,
pedagogical hints without giving away the full solution.
"""

HINT_KNOWLEDGE_BASE = {
    "two-sum": [
        "Think about what value you need to find for each element `nums[i]`: specifically `target - nums[i]`.",
        "Instead of searching the remaining array in O(N) time with a nested loop, can you look it up in O(1) time using a Hash Map?",
        "Iterate through the array once. For each element, check if the complement exists in your map. If not, store the current element and its index."
    ],
    "reverse-linked-list": [
        "You need three pointers: `prev` (initialized to null), `curr` (starting at head), and `next_node`.",
        "Before changing `curr.next`, make sure to save the reference to the next node: `next_node = curr.next`.",
        "Update `curr.next = prev`, advance `prev = curr`, and move `curr = next_node`. Return `prev` at the end."
    ],
    "valid-parentheses": [
        "A Last-In, First-Out (LIFO) data structure is ideal for matching nested pairs. Consider using a Stack.",
        "When encountering an opening bracket '(', '{', or '[', push it onto the stack.",
        "When encountering a closing bracket, check if the stack is non-empty and if the top element matches the closing pair. If not, the string is invalid."
    ],
    "maximum-subarray": [
        "Look into Kadane's Algorithm. At each position, decide whether to add the current number to the existing subarray or start fresh.",
        "Keep two variables: `current_sum` and `max_sum` initialized to `nums[0]`.",
        "Update `current_sum = max(nums[i], current_sum + nums[i])`, then `max_sum = max(max_sum, current_sum)`."
    ],
    "binary-search": [
        "Ensure the array is sorted. Maintain two pointers: `left = 0` and `right = len(nums) - 1`.",
        "Calculate `mid = left + (right - left) // 2` to avoid integer overflow.",
        "If `nums[mid] == target`, return `mid`. If `nums[mid] < target`, search the right half (`left = mid + 1`); otherwise search the left (`right = mid - 1`)."
    ]
}


def generate_coding_hint(problem_slug: str, problem_title: str, topic: str, user_code: str = "", hint_level: int = 1):
    slug = (problem_slug or "").strip().lower()
    hints = HINT_KNOWLEDGE_BASE.get(slug)

    if hints:
        idx = min(max(hint_level - 1, 0), len(hints) - 1)
        selected_hint = hints[idx]
    else:
        topic_lower = (topic or "").lower()
        if "array" in topic_lower or "string" in topic_lower:
            selected_hint = "Consider using two pointers, a sliding window, or a hash map/frequency counter to optimize time complexity to O(N)."
        elif "tree" in topic_lower or "graph" in topic_lower:
            selected_hint = "Consider whether a Breadth-First Search (queue) or Depth-First Search (recursion/stack) is better suited for traversing these nodes."
        elif "dynamic programming" in topic_lower or "dp" in topic_lower:
            selected_hint = "Break down the problem into optimal substructure. Define your state dp[i] and find the recurrence relation that builds upon smaller subproblems."
        elif "linked list" in topic_lower:
            selected_hint = "Draw out the pointers. Using a dummy head node often simplifies edge cases like inserting or deleting the actual head."
        else:
            selected_hint = f"Break {problem_title or 'the problem'} down into base cases. Identify constraints and test your logic against edge cases like empty inputs or single elements."

    return {
        "hint": selected_hint,
        "hint_level": hint_level,
        "topic": topic,
        "suggestion": "Write down a trace of your variables on paper before running the code."
    }
