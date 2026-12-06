class Solution(object):
    def runningSum(self, nums):
        n=len(nums)
        a=[0]*n

        for i in range(n):
            t=0
            for j in range(i+1):
                t+=nums[j]
            a[i] = t
        return a       