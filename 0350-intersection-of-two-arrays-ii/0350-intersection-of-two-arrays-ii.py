class Solution(object):
    def intersect(self, nums1, nums2):
        nums2=list(nums2)
        r=[]
        for n in nums1:
            if n in nums2:
                r.append(n)
                nums2.remove(n) 

        return r       