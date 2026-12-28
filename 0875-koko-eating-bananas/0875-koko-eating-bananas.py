class Solution(object):
    def minEatingSpeed(self, piles, h):
        def hours_needed(k):
            return sum((pile + k - 1) // k for pile in piles)
        
        left, right = 1, max(piles)
        while left < right:
            mid = (left + right) // 2
            if hours_needed(mid) <= h:
                right = mid
            else:
                left = mid + 1
        return left