class Solution(object):
    def isHappy(self, n):
                def sum_of_squares(num):
                    total = 0
                    while num > 0:
                        digit = num % 10
                        total += digit ** 2
                        num = num // 10
                    return total
        
                while n != 1 and n != 4:  
                    n = sum_of_squares(n)
        
                return n == 1 
        