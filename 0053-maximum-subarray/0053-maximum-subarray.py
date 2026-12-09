class Solution(object):
    def maxSubArray(self, nums):

         #  Kadane's Algorithm

        c=nums[0]
        b=nums[0]

        for i in range(1, len(nums)):
            n=nums[i]
            c=max(n,c+n)
            b=max(b,c)
        return b

        