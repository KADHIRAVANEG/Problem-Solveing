class Solution(object):
    def removeDuplicates(self, nums):
        u=sorted(set(nums))
        for i in range(len(u)):
            nums[i]=u[i]
        return len(u)
        