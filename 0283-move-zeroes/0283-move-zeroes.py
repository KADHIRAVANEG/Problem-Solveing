class Solution(object):
    def moveZeroes(self, nums):
        a=0
        n = len(nums)
        for i in range(len(nums)):
            if nums[i] ==0:
                a=i+1
                while  (a < n and nums[a]==0):
                    a+=1
                if a<n:    
                    nums[i],nums[a] = nums[a],nums[i]
                else:
                    break    
                    

