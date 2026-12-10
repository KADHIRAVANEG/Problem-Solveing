class Solution(object):
    def lengthOfLongestSubstring(self, s):
        
        last = [-1] * 128
        left = 0
        best = 0
        
        for right in range(len(s)):
            code = ord(s[right])
            if last[code] >= left:
                left = last[code] + 1
            last[code] = right
            best = max(best, right - left + 1)
        
        return best