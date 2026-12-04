class Solution(object):
    def firstMatchingIndex(self, s):
        for i in range(len(s)):
            if s[i]==s[len(s)-1-i]:
                return i
        return -1