class Solution(object):
    def numWaterBottles(self, numBottles, numExchange):
        t=numBottles
        e=numBottles
        while e>=numExchange:
            n=e//numExchange
            l=e%numExchange

            t+=n
            e=n+l
        return t
        