import bisect

class Solution(object):
    def searchRange(self, nums, target):
        
        left = bisect.bisect_left(nums, target)
        
        if left == len(nums) or nums[left] != target:
            return [-1, -1]
        
        right = bisect.bisect_right(nums, target) - 1
        return [left, right]