from collections import Counter

class Solution(object):
    def intersect(self, nums1, nums2):
        
        count = Counter(nums1) & Counter(nums2)
        return list(count.elements())