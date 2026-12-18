import bisect

class Solution(object):
    def search(self, nums, target):
        
        i = bisect.bisect_left(nums, target)
        if i < len(nums) and nums[i] == target:
            return i
        return -1