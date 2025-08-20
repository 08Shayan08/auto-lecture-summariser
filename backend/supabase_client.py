# backend/supabase_client.py
import os
from dotenv import load_dotenv
from supabase import create_client

# Load environment variables
load_dotenv()

def get_supabase():
    """Initialize and return Supabase client with error handling."""
    try:
        url = os.getenv("SUPABASE_URL").strip()
        key = os.getenv("ANON_KEY")
        
        if not url or not key:
            raise ValueError("Missing Supabase credentials in .env file")
            
        return create_client(url, key)
    except Exception as e:
        print(f"❌ Error initializing Supabase: {str(e)}")
        raise

def test_connection():
    """Test the Supabase connection and print the result."""
    try:
        supabase = get_supabase()
        print("✅ Successfully connected to Supabase!")
        return True
    except Exception as e:
        print(f"❌ Connection test failed: {str(e)}")
        return False

if __name__ == "__main__":
    test_connection()
    try:
        supabase = get_supabase()
        
        # Test authentication
        auth_response = supabase.auth.get_user()
        
        # Test database connection
        db_response = supabase.table('transcripts').select("*").limit(1).execute()
        
        print("✅ Successfully connected to Supabase!")
        print(f"🔑 Authenticated as user: {auth_response.user.email if hasattr(auth_response, 'user') else 'Anonymous'}")
        print(f"📊 Database connection test: {'Success' if not hasattr(db_response, 'error') else 'Failed'}")
        
    except Exception as e:
        print(f"❌ Error during connection test: {str(e)}")
        raise False

if __name__ == "__main__":
    test_connection()