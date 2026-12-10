class Solution(object):
    def wordPattern(self, pattern, s):
        words = s.split()
        return (len(words) == len(pattern) and
                len(set(pattern)) == len(set(words)) == len(set(zip(pattern, words))))
        