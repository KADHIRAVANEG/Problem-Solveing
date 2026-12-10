from collections import Counter
class Solution(object):
    def longestPalindrome(self, s):
        o=0
        for c in Counter(s).values():
            if c%2==1:
                o+=1
        if o==0:
            return len(s)
        return len(s)-o+1
        