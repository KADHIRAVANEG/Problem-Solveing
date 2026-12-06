class Solution(object):
    def kidsWithCandies(self, candies, extraCandies):
        m=max(candies)

        a=[]
        for c in candies:
            a.append(c+extraCandies>=m)
        return a
        