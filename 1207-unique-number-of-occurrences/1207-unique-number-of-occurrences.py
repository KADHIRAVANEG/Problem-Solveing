from collections import Counter

class Solution(object):
    def uniqueOccurrences(self, arr):
        
        count = Counter(arr)
        return len(set(count.values())) == len(count)