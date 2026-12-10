class Solution(object):
    def isValid(self, s):
        stack = []
        m = {"(": ")", "[": "]", "{": "}"}
        for ch in s:
            if ch in m:
                stack.append(m[ch])
            elif not stack or stack.pop()!=ch:
                return False

        return not stack


        