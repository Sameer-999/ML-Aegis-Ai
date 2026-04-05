import MetaTrader5 as mt5
import requests
import time
import pandas as pd
import json

# --- Configuration ---
API_URL = "https://YOUR_APP_URL.aistudio.google.com/api" # Replace with your actual App URL
SYMBOL = "EURUSD"
TIMEFRAME = mt5.TIMEFRAME_M1

def connect_mt5():
    if not mt5.initialize():
        print("MT5 initialization failed")
        return False
    print("Connected to MT5")
    return True

def get_market_data():
    rates = mt5.copy_rates_from_pos(SYMBOL, TIMEFRAME, 0, 100)
    if rates is None:
        return None
    df = pd.DataFrame(rates)
    df['time'] = pd.to_datetime(df['time'], unit='s')
    return df.to_dict('records')

def sync_with_dashboard():
    while True:
        try:
            # 1. Send Market Data to Dashboard
            data = get_market_data()
            # In a real implementation, you'd POST this to your backend
            
            # 2. Check for signals from Dashboard
            response = requests.get(f"{API_URL}/status")
            status = response.json()
            
            # 3. Execute trades if needed
            # (Implementation of mt5.order_send based on status['activeTrades'])
            
            print(f"Synced. Balance: {status['balance']}")
            time.sleep(5)
        except Exception as e:
            print(f"Sync error: {e}")
            time.sleep(10)

if __name__ == "__main__":
    if connect_mt5():
        sync_with_dashboard()
