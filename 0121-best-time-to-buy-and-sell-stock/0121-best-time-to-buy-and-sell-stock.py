class Solution(object):
    def maxProfit(self, prices):
        min_pric=float('inf')
        max_prof=0

        for i in prices:
            min_pric=min(min_pric,i)
            max_prof=max(max_prof,i-min_pric)
        return max_prof
        