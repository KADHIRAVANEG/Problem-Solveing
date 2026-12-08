class Solution(object):
    def thirdMax(self, nums):
        u=sorted(set(nums))
        if len(u)>=3:
            return u[-3]
        return u[-1]

        