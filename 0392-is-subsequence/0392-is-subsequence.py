class Solution(object):
    def isSubsequence(self, s, t):
        it = iter(t)
        return all(ch in it for ch in s)